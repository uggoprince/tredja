import 'server-only';
import { cache } from 'react';
import { desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { activityLog, members, projects, books } from '@/db/schema';
import type { ActivityEntry } from '@/types';

export const getActivity = cache(async (orgId: string, limit = 50): Promise<ActivityEntry[]> => {
  const rows = await db.query.activityLog.findMany({
    where: eq(activityLog.orgId, orgId),
    orderBy: desc(activityLog.createdAt),
    limit,
    with: { admin: true },
  });

  const memberIds = rows.filter((r) => r.targetType === 'member' && r.targetId).map((r) => r.targetId!);
  const projectIds = rows.filter((r) => r.targetType === 'project' && r.targetId).map((r) => r.targetId!);
  const bookIds = rows.filter((r) => r.targetType === 'book' && r.targetId).map((r) => r.targetId!);

  const [memberRows, projectRows, bookRows] = await Promise.all([
    memberIds.length ? db.select({ id: members.id, fullName: members.fullName }).from(members).where(inArray(members.id, memberIds)) : [],
    projectIds.length ? db.select({ id: projects.id, title: projects.title }).from(projects).where(inArray(projects.id, projectIds)) : [],
    bookIds.length ? db.select({ id: books.id, title: books.title }).from(books).where(inArray(books.id, bookIds)) : [],
  ]);

  const memberMap = new Map(memberRows.map((m) => [m.id, m.fullName]));
  const projectMap = new Map(projectRows.map((p) => [p.id, p.title]));
  const bookMap = new Map(bookRows.map((b) => [b.id, b.title]));

  return rows.map((r) => {
    let target = '';
    if (r.targetType === 'member' && r.targetId) target = memberMap.get(r.targetId) ?? 'Unknown member';
    else if (r.targetType === 'project' && r.targetId) target = projectMap.get(r.targetId) ?? 'Unknown project';
    else if (r.targetType === 'book' && r.targetId) target = bookMap.get(r.targetId) ?? 'Unknown book';

    return {
      id: r.id,
      who: r.admin?.username ?? '—',
      action: r.action,
      target,
      detail: r.summary ?? '',
      amount: r.meta.amount ?? null,
      when: r.createdAt,
    };
  });
});
