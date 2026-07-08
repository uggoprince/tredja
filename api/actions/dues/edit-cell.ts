'use server';

import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { entries } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { findDuesBlockForYear } from '@/lib/queries/dues';
import { editDuesCellSchema } from '@/form-schemas/dues';
import type { EditDuesCellInput, ActionError } from '@/types';

export type EditDuesCellState = { error: ActionError } | undefined;

export async function editDuesCell(year: number, data: EditDuesCellInput): Promise<EditDuesCellState> {
  const session = await verifySession();
  const parsed = editDuesCellSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Invalid request.' } };

  const found = await findDuesBlockForYear(session.orgId, year);
  if (!found) return { error: { message: 'Dues book not found.' } };

  const [entry] = await db.select().from(entries).where(eq(entries.id, parsed.data.entryId)).limit(1);
  if (!entry || entry.blockId !== found.block.id) return { error: { message: 'Entry not found.' } };

  const nextCells = { ...entry.cells, [parsed.data.key]: parsed.data.value };

  await db.update(entries).set({ cells: nextCells, updatedAt: new Date().toISOString() }).where(eq(entries.id, entry.id));
}
