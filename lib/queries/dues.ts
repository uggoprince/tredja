import 'server-only';
import { cache } from 'react';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { books } from '@/db/schema';
import type { DuesColumn, DuesRow, YearDues } from '@/types';

export type DuesBlockConfig = {
  columns: DuesColumn[];
  defaultRate: number;
};

export const getDuesYears = cache(async (orgId: string): Promise<number[]> => {
  const rows = await db.select({ year: books.year }).from(books).where(and(eq(books.orgId, orgId), eq(books.kind, 'dues')));
  return rows.map((r) => r.year!).sort((a, b) => b - a);
});

export const getDuesForYear = cache(async (orgId: string, year: number): Promise<YearDues | null> => {
  const book = await db.query.books.findFirst({
    where: and(eq(books.orgId, orgId), eq(books.kind, 'dues'), eq(books.year, year)),
    with: {
      bookBlocks: {
        with: { entries: { with: { member: true } } },
      },
    },
  });
  if (!book) return null;

  const block = book.bookBlocks[0];
  if (!block) return null;

  const config = block.config as DuesBlockConfig;
  const rows: DuesRow[] = block.entries.map((e) => {
    const cells = e.cells as Record<string, string | number>;
    return {
      ...cells,
      id: e.id,
      memberId: e.memberId ?? '',
      memberName: e.member?.fullName ?? 'Unknown member',
      memberUnit: e.member?.unit ?? '',
      amount: Number(cells.amount ?? 0),
      status: (cells.status as DuesRow['status']) ?? 'Unpaid',
      paidOn: (cells.paidOn as string) ?? '',
      method: (cells.method as string) ?? '',
    };
  });

  return { rate: config.defaultRate, columns: config.columns, rows };
});

export async function getAllDuesByYear(orgId: string): Promise<{ years: number[]; byYear: Record<number, YearDues> }> {
  const years = await getDuesYears(orgId);
  const perYear = await Promise.all(years.map((year) => getDuesForYear(orgId, year)));
  const byYear: Record<number, YearDues> = {};
  years.forEach((year, i) => {
    const yearDues = perYear[i];
    if (yearDues) byYear[year] = yearDues;
  });
  return { years, byYear };
}

export async function findDuesBlockForYear(orgId: string, year: number) {
  const book = await db.query.books.findFirst({
    where: and(eq(books.orgId, orgId), eq(books.kind, 'dues'), eq(books.year, year)),
    with: { bookBlocks: true },
  });
  const block = book?.bookBlocks[0];
  if (!book || !block) return null;

  return { book, block, config: block.config as DuesBlockConfig };
}
