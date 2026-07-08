'use server';

import { randomBytes } from 'node:crypto';
import { db } from '@/db';
import { invites } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { hashToken, INVITE_DURATION_MS } from '@/lib/auth/invite-token';
import { paths } from '@/lib/paths';

export type CreateInviteResult = { url: string } | { error: string };

export async function createInvite(): Promise<CreateInviteResult> {
  const session = await verifySession();
  if (session.role !== 'owner') {
    return { error: 'Only the org owner can generate invite links.' };
  }

  const token = randomBytes(24).toString('base64url');
  const expiresAt = new Date(Date.now() + INVITE_DURATION_MS);

  await db.insert(invites).values({
    orgId: session.orgId,
    tokenHash: hashToken(token),
    invitedBy: session.adminId,
    role: 'admin',
    expiresAt: expiresAt.toISOString(),
  });

  return { url: paths.invite(token) };
}
