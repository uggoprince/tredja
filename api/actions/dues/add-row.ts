'use server';

import { and, eq, notInArray } from 'drizzle-orm';
import { db } from '@/db';
import { entries, members, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { findDuesBlockForYear } from '@/lib/queries/dues';
import { addDuesRowSchema } from '@/form-schemas/dues';
import { isUniqueViolation } from '@/lib/auth/db-errors';
import type { AddDuesRowInput, ActionError } from '@/types';

export type AddDuesRowState = { error: ActionError } | undefined;

export async function addDuesRow(data: AddDuesRowInput): Promise<AddDuesRowState> {
  const session = await verifySession();
  const parsed = addDuesRowSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Invalid request.' } };

  const found = await findDuesBlockForYear(session.orgId, parsed.data.year);
  if (!found) return { error: { message: 'Dues book not found.' } };

  const existing = await db.select({ memberId: entries.memberId }).from(entries).where(eq(entries.blockId, found.block.id));
  const usedIds = existing.map((e) => e.memberId).filter((id): id is string => id != null);

  const candidates = await db.select().from(members)
    .where(usedIds.length ? and(eq(members.orgId, session.orgId), notInArray(members.id, usedIds)) : eq(members.orgId, session.orgId))
    .orderBy(members.createdAt)
    .limit(1);

  const next = candidates[0];
  if (!next) return { error: { message: 'Every member already has a row for this year.' } };

  try {
    await db.insert(entries).values({
      blockId: found.block.id,
      memberId: next.id,
      cells: { amount: found.config.defaultRate, status: 'Unpaid', paidOn: '', method: '' },
    });
  } catch (err) {
    if (isUniqueViolation(err, 'one_row_per_member_per_block')) {
      return { error: { message: 'That member already has a row for this year.' } };
    }
    throw err;
  }

  await db.insert(activityLog).values({
    orgId: session.orgId,
    adminId: session.adminId,
    action: 'added member to',
    targetType: 'book',
    targetId: found.book.id,
    summary: next.fullName,
    meta: { amount: null },
  });
}
