'use server';

import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { invites } from '@/db/schema';
import { hashToken } from '@/lib/auth/invite-token';

export type InviteLookup =
  | { status: 'valid' }
  | { status: 'invalid' }
  | { status: 'expired' }
  | { status: 'used' };

export async function lookupInvite(token: string): Promise<InviteLookup> {
  const [invite] = await db.select().from(invites).where(eq(invites.tokenHash, hashToken(token))).limit(1);

  if (!invite) return { status: 'invalid' };
  if (invite.acceptedAt) return { status: 'used' };
  if (new Date(invite.expiresAt).getTime() <= Date.now()) return { status: 'expired' };
  return { status: 'valid' };
}
