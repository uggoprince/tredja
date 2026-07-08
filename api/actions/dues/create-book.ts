'use server';

import { db } from '@/db';
import { books, bookBlocks, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { getDuesYears, findDuesBlockForYear, type DuesBlockConfig } from '@/lib/queries/dues';
import { isUniqueViolation } from '@/lib/auth/db-errors';
import { duesBookRollover, fmtDate } from '@/lib/helpers';
import type { ActionError } from '@/types';

export type CreateDuesBookState = { error: ActionError } | undefined;

export async function createDuesBook(): Promise<CreateDuesBookState> {
  const session = await verifySession();

  const years = await getDuesYears(session.orgId);
  const { latestYear, nextYear, opensOn, allowed } = duesBookRollover(years);
  if (!allowed) {
    return { error: { message: `The ${nextYear} Dues book opens ${fmtDate(opensOn.toISOString())}.` } };
  }

  const prior = latestYear ? await findDuesBlockForYear(session.orgId, latestYear) : null;
  const config: DuesBlockConfig = prior
    ? { columns: prior.config.columns, defaultRate: prior.config.defaultRate }
    : { columns: [], defaultRate: 0 };

  try {
    await db.transaction(async (tx) => {
      const [book] = await tx.insert(books).values({
        orgId: session.orgId,
        kind: 'dues',
        title: `${nextYear} Dues`,
        year: nextYear,
      }).returning({ id: books.id });

      await tx.insert(bookBlocks).values({
        bookId: book.id,
        type: 'list',
        position: 0,
        config,
      });

      await tx.insert(activityLog).values({
        orgId: session.orgId,
        adminId: session.adminId,
        action: 'created book',
        targetType: 'book',
        targetId: book.id,
        summary: `${nextYear} Dues`,
        meta: { amount: null },
      });
    });
  } catch (err) {
    if (isUniqueViolation(err, 'one_dues_book_per_year')) {
      return { error: { message: `A ${nextYear} Dues book already exists.` } };
    }
    throw err;
  }
}
