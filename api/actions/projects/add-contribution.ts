'use server';

import { db } from '@/db';
import { entries, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { findProjectRoleBlock } from '@/lib/queries/projects';
import { addContributionSchema } from '@/form-schemas/projects';
import type { AddContributionInput, ActionError } from '@/types';

export type AddContributionState = { error: ActionError<keyof AddContributionInput> } | undefined;

export async function addContribution(data: AddContributionInput): Promise<AddContributionState> {
  const session = await verifySession();
  const parsed = addContributionSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Enter a source, amount, and date.' } };

  const block = await findProjectRoleBlock(session.orgId, parsed.data.projectId, 'contributions');
  if (!block) return { error: { message: 'Project not found.' } };

  await db.insert(entries).values({
    blockId: block.id,
    cells: { who: parsed.data.who, amount: parsed.data.amount, date: parsed.data.date },
  });

  await db.insert(activityLog).values({
    orgId: session.orgId,
    adminId: session.adminId,
    action: 'added contribution',
    targetType: 'project',
    targetId: parsed.data.projectId,
    summary: parsed.data.who,
    meta: { amount: parsed.data.amount },
  });
}
