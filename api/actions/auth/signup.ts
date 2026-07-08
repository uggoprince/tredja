'use server';

import { redirect } from 'next/navigation';
import { db } from '@/db';
import { orgs, admins } from '@/db/schema';
import { hashPassword } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';
import { slugify, InvalidSlugError } from '@/lib/auth/slug';
import { isUniqueViolation } from '@/lib/auth/db-errors';
import { signupSchema } from '@/form-schemas/auth';
import type { SignupInput, ActionError } from '@/types/auth';
import { paths } from '@/lib/paths';

export type SignupState = { error: ActionError<keyof SignupInput> } | undefined;

export async function signup(data: SignupInput): Promise<SignupState> {
  const parsed = signupSchema.safeParse(data);
  if (!parsed.success) {
    return { error: { message: 'Enter your organization name, username, and password.' } };
  }
  const { orgName, username, password } = parsed.data;

  let slug: string;
  try {
    slug = slugify(orgName);
  } catch (err) {
    if (err instanceof InvalidSlugError) return { error: { field: 'orgName', message: err.message } };
    throw err;
  }

  const passwordHash = await hashPassword(password);

  let session: { adminId: string; orgId: string };
  try {
    session = await db.transaction(async (tx) => {
      const [org] = await tx.insert(orgs).values({ name: orgName, slug }).returning({ id: orgs.id });
      const [admin] = await tx.insert(admins).values({
        orgId: org.id,
        username,
        passwordHash,
        role: 'owner',
      }).returning({ id: admins.id });
      return { adminId: admin.id, orgId: org.id };
    });
  } catch (err) {
    if (isUniqueViolation(err, 'orgs_slug_key')) {
      return { error: { field: 'orgName', message: 'That organization name is already taken — try a different one.' } };
    }
    throw err;
  }

  await createSession({ adminId: session.adminId, orgId: session.orgId, role: 'owner' });
  redirect(paths.orgAdmin(slug));
}
