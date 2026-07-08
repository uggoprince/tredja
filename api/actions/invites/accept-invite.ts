'use server';

import { redirect } from 'next/navigation';
import { and, eq, isNull, gt } from 'drizzle-orm';
import { db } from '@/db';
import { invites, admins, orgs } from '@/db/schema';
import { hashPassword } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';
import { hashToken } from '@/lib/auth/invite-token';
import { isUniqueViolation } from '@/lib/auth/db-errors';
import { acceptInviteSchema } from '@/form-schemas/auth';
import type { AcceptInviteInput, ActionError } from '@/types/auth';
import { paths } from '@/lib/paths';

export type AcceptInviteState = { error: ActionError<keyof AcceptInviteInput> } | undefined;

class InviteClaimError extends Error {}

export async function acceptInvite(
  token: string,
  data: AcceptInviteInput,
): Promise<AcceptInviteState> {
  const parsed = acceptInviteSchema.safeParse(data);
  if (!parsed.success) {
    return { error: { message: 'Choose a username and password.' } };
  }
  const { username, password } = parsed.data;

  const passwordHash = await hashPassword(password);
  const tokenHash = hashToken(token);

  let session: { adminId: string; orgId: string; role: 'owner' | 'admin'; orgSlug: string };
  try {
    session = await db.transaction(async (tx) => {
      const [claimed] = await tx.update(invites)
        .set({ acceptedAt: new Date().toISOString() })
        .where(and(
          eq(invites.tokenHash, tokenHash),
          isNull(invites.acceptedAt),
          gt(invites.expiresAt, new Date().toISOString()),
        ))
        .returning({ orgId: invites.orgId, role: invites.role });

      if (!claimed) {
        throw new InviteClaimError('This invite has already been used or has expired.');
      }

      const [admin] = await tx.insert(admins).values({
        orgId: claimed.orgId,
        username,
        passwordHash,
        role: claimed.role,
      }).returning({ id: admins.id });

      const [org] = await tx.select({ slug: orgs.slug }).from(orgs).where(eq(orgs.id, claimed.orgId)).limit(1);

      return { adminId: admin.id, orgId: claimed.orgId, role: claimed.role, orgSlug: org.slug };
    });
  } catch (err) {
    if (err instanceof InviteClaimError) return { error: { message: err.message } };
    if (isUniqueViolation(err, 'admins_org_id_username_key')) {
      return { error: { field: 'username', message: 'That username is already taken in this organization.' } };
    }
    throw err;
  }

  await createSession(session);
  redirect(paths.orgAdmin(session.orgSlug));
}
