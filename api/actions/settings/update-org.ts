'use server';

import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orgs, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { updateOrgSchema } from '@/form-schemas/settings';
import type { UpdateOrgInput, ActionError } from '@/types';

export type UpdateOrgState = { error: ActionError<keyof UpdateOrgInput> } | undefined;

export async function updateOrg(data: UpdateOrgInput): Promise<UpdateOrgState> {
  const session = await verifySession();
  if (session.role !== 'owner') {
    return { error: { message: 'Only the org owner can update settings.' } };
  }

  const parsed = updateOrgSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Check the organization details and try again.' } };

  await db.update(orgs).set({
    name: parsed.data.name,
    tagline: parsed.data.tagline || null,
    establishedYear: parsed.data.establishedYear,
    treasurerName: parsed.data.treasurerName || null,
    currency: parsed.data.currency,
    updatedAt: new Date().toISOString(),
  }).where(eq(orgs.id, session.orgId));

  await db.insert(activityLog).values({
    orgId: session.orgId,
    adminId: session.adminId,
    action: 'updated settings',
    targetType: 'org',
    targetId: session.orgId,
    summary: '',
    meta: { amount: null },
  });
}
