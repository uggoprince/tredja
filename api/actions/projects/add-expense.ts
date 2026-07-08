'use server';

import { db } from '@/db';
import { entries, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { findProjectRoleBlock } from '@/lib/queries/projects';
import { addExpenseSchema } from '@/form-schemas/projects';
import type { AddExpenseInput, ActionError } from '@/types';

export type AddExpenseState = { error: ActionError<keyof AddExpenseInput> } | undefined;

export async function addExpense(data: AddExpenseInput): Promise<AddExpenseState> {
  const session = await verifySession();
  const parsed = addExpenseSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Enter an item, amount, and date.' } };

  const block = await findProjectRoleBlock(session.orgId, parsed.data.projectId, 'expenses');
  if (!block) return { error: { message: 'Project not found.' } };

  await db.insert(entries).values({
    blockId: block.id,
    cells: { label: parsed.data.label, amount: parsed.data.amount, date: parsed.data.date },
  });

  await db.insert(activityLog).values({
    orgId: session.orgId,
    adminId: session.adminId,
    action: 'recorded expense',
    targetType: 'project',
    targetId: parsed.data.projectId,
    summary: parsed.data.label,
    meta: { amount: parsed.data.amount },
  });
}
