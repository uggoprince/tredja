import 'server-only';
import { cache } from 'react';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { members } from '@/db/schema';
import type { Member } from '@/types';

export const getMembers = cache(async (orgId: string): Promise<Member[]> => {
  const rows = await db.select().from(members).where(eq(members.orgId, orgId)).orderBy(asc(members.fullName));

  return rows.map((m) => ({
    id: m.id,
    name: m.fullName,
    unit: m.unit ?? '',
    joinedYear: m.joinedYear ?? new Date(m.createdAt).getFullYear(),
  }));
});
