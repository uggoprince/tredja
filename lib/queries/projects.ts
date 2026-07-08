import 'server-only';
import { cache } from 'react';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { projects, books } from '@/db/schema';
import type { Contribution, Expense, Project } from '@/types';

export type ProjectBlockRole = 'contributions' | 'expenses';

export type ProjectBlockConfig = {
  role: ProjectBlockRole;
  columns: { key: string; label: string; type: string }[];
};

const STATUS_TO_LABEL = {
  planned: 'Planned',
  ongoing: 'Active',
  completed: 'Completed',
  archived: 'Archived',
} as const;

type ProjectWithBlocks = Awaited<ReturnType<typeof loadProjectRow>>;

async function loadProjectRow(where: ReturnType<typeof and>) {
  return db.query.projects.findFirst({
    where,
    with: { books: { with: { bookBlocks: { with: { entries: true } } } } },
  });
}

function mapProject(p: NonNullable<ProjectWithBlocks>): Project {
  const book = p.books[0];
  const blocks = book?.bookBlocks ?? [];
  const contribBlock = blocks.find((b) => (b.config as ProjectBlockConfig).role === 'contributions');
  const expenseBlock = blocks.find((b) => (b.config as ProjectBlockConfig).role === 'expenses');

  const contributions = (contribBlock?.entries ?? []).map((e) => e.cells as unknown as Contribution);
  const expenses = (expenseBlock?.entries ?? []).map((e) => e.cells as unknown as Expense);
  const raised = contributions.reduce((s, c) => s + c.amount, 0);

  return {
    id: p.id,
    name: p.title,
    status: STATUS_TO_LABEL[p.status as keyof typeof STATUS_TO_LABEL] ?? 'Planned',
    target: Number(p.targetAmount ?? 0),
    raised,
    summary: p.summary ?? '',
    description: p.description ?? '',
    started: p.startDate ?? '',
    contributions,
    expenses,
  };
}

export const getProjects = cache(async (orgId: string): Promise<Project[]> => {
  const rows = await db.query.projects.findMany({
    where: eq(projects.orgId, orgId),
    with: { books: { with: { bookBlocks: { with: { entries: true } } } } },
  });
  return rows.map(mapProject);
});

export const getProject = cache(async (orgId: string, projectId: string): Promise<Project | null> => {
  const row = await loadProjectRow(and(eq(projects.orgId, orgId), eq(projects.id, projectId)));
  return row ? mapProject(row) : null;
});

export async function findProjectBook(orgId: string, projectId: string) {
  const book = await db.query.books.findFirst({
    where: and(eq(books.orgId, orgId), eq(books.kind, 'project'), eq(books.projectId, projectId)),
    with: { bookBlocks: true },
  });
  return book ?? null;
}

export async function findProjectRoleBlock(orgId: string, projectId: string, role: ProjectBlockRole) {
  const book = await findProjectBook(orgId, projectId);
  if (!book) return null;
  return book.bookBlocks.find((b) => (b.config as ProjectBlockConfig).role === role) ?? null;
}
