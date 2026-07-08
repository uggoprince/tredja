'use server';

import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { entries, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { findDuesBlockForYear } from '@/lib/queries/dues';
import { toggleDuesStatusSchema } from '@/form-schemas/dues';
import type { ToggleDuesStatusInput, ActionError } from '@/types';

export type ToggleDuesStatusState = { error: ActionError } | undefined;

export async function toggleDuesStatus(year: number, data: ToggleDuesStatusInput): Promise<ToggleDuesStatusState> {
  const session = await verifySession();
  const parsed = toggleDuesStatusSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Invalid request.' } };

  const found = await findDuesBlockForYear(session.orgId, year);
  if (!found) return { error: { message: 'Dues book not found.' } };

  const [entry] = await db.select().from(entries).where(eq(entries.id, parsed.data.entryId)).limit(1);
  if (!entry || entry.blockId !== found.block.id) return { error: { message: 'Entry not found.' } };

  const cells = entry.cells;
  const nowPaid = cells.status !== 'Paid';
  const amount = Number(cells.amount ?? 0);
  const nextCells = {
    ...cells,
    status: nowPaid ? 'Paid' : 'Unpaid',
    paidOn: nowPaid ? new Date().toISOString().slice(0, 10) : '',
    method: nowPaid ? (cells.method || 'Transfer') : '',
  };

  await db.update(entries).set({ cells: nextCells, updatedAt: new Date().toISOString() }).where(eq(entries.id, entry.id));

  await db.insert(activityLog).values({
    orgId: session.orgId,
    adminId: session.adminId,
    action: 'marked',
    targetType: 'member',
    targetId: entry.memberId,
    summary: `${nowPaid ? 'Paid' : 'Unpaid'} · ${year} Dues`,
    meta: { amount: nowPaid ? amount : null },
  });
}
