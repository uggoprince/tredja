'use server';

import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { bookBlocks, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { findDuesBlockForYear, type DuesBlockConfig } from '@/lib/queries/dues';
import { addDuesColumnSchema } from '@/form-schemas/dues';
import type { AddDuesColumnInput, ActionError } from '@/types';

export type AddDuesColumnState = { error: ActionError } | undefined;

const LABELS: Record<string, string> = { text: 'Note', money: 'Amount', number: 'Count', status: 'Confirmed', date: 'Logged' };

export async function addDuesColumn(data: AddDuesColumnInput): Promise<AddDuesColumnState> {
  const session = await verifySession();
  const parsed = addDuesColumnSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Invalid request.' } };

  const found = await findDuesBlockForYear(session.orgId, parsed.data.year);
  if (!found) return { error: { message: 'Dues book not found.' } };

  const labelBase = LABELS[parsed.data.type] ?? 'Field';
  const sameBase = found.config.columns.filter((c) => c.label === labelBase || c.label.startsWith(labelBase + ' ')).length;
  const label = sameBase > 0 ? `${labelBase} ${sameBase + 1}` : labelBase;
  const key = `${parsed.data.type}_${randomUUID()}`;

  const nextConfig: DuesBlockConfig = {
    ...found.config,
    columns: [...found.config.columns, { key, label, type: parsed.data.type, w: 130 }],
  };

  await db.update(bookBlocks).set({ config: nextConfig, updatedAt: new Date().toISOString() }).where(eq(bookBlocks.id, found.block.id));

  await db.insert(activityLog).values({
    orgId: session.orgId,
    adminId: session.adminId,
    action: 'added column',
    targetType: 'book',
    targetId: found.book.id,
    summary: `${label} (${parsed.data.type})`,
    meta: { amount: null },
  });
}
