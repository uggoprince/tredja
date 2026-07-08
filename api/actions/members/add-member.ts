'use server';

import { db } from '@/db';
import { members, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { addMemberSchema } from '@/form-schemas/members';
import type { AddMemberInput, ActionError } from '@/types';

export type AddMemberState = { error: ActionError<keyof AddMemberInput> } | undefined;

export async function addMember(data: AddMemberInput): Promise<AddMemberState> {
  const session = await verifySession();
  const parsed = addMemberSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Enter a name, unit, and the year they joined.' } };

  const [member] = await db.insert(members).values({
    orgId: session.orgId,
    fullName: parsed.data.fullName,
    unit: parsed.data.unit,
    joinedYear: parsed.data.joinedYear,
  }).returning({ id: members.id });

  await db.insert(activityLog).values({
    orgId: session.orgId,
    adminId: session.adminId,
    action: 'added member',
    targetType: 'member',
    targetId: member.id,
    summary: `${parsed.data.unit} unit`,
    meta: { amount: null },
  });
}
