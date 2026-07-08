'use server';

import { db } from '@/db';
import { projects, books, bookBlocks, activityLog } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { slugify } from '@/lib/auth/slug';
import { isUniqueViolation } from '@/lib/auth/db-errors';
import { createProjectSchema } from '@/form-schemas/projects';
import type { ProjectBlockConfig } from '@/lib/queries/projects';
import type { CreateProjectInput, ActionError } from '@/types';

export type CreateProjectState = { error: ActionError<keyof CreateProjectInput> } | undefined;

export async function createProject(data: CreateProjectInput): Promise<CreateProjectState> {
  const session = await verifySession();
  const parsed = createProjectSchema.safeParse(data);
  if (!parsed.success) return { error: { message: 'Enter a project name, summary, description, target, and start date.' } };

  const slug = slugify(parsed.data.title);

  const contributionsConfig: ProjectBlockConfig = {
    role: 'contributions',
    columns: [
      { key: 'who', label: 'Source', type: 'text' },
      { key: 'amount', label: 'Amount', type: 'money' },
      { key: 'date', label: 'Date', type: 'date' },
    ],
  };
  const expensesConfig: ProjectBlockConfig = {
    role: 'expenses',
    columns: [
      { key: 'label', label: 'Item', type: 'text' },
      { key: 'amount', label: 'Amount', type: 'money' },
      { key: 'date', label: 'Date', type: 'date' },
    ],
  };

  try {
    await db.transaction(async (tx) => {
      const [project] = await tx.insert(projects).values({
        orgId: session.orgId,
        slug,
        title: parsed.data.title,
        summary: parsed.data.summary,
        description: parsed.data.description,
        status: 'planned',
        targetAmount: parsed.data.targetAmount.toString(),
        startDate: parsed.data.startDate,
      }).returning({ id: projects.id });

      const [book] = await tx.insert(books).values({
        orgId: session.orgId,
        kind: 'project',
        title: parsed.data.title,
        projectId: project.id,
      }).returning({ id: books.id });

      await tx.insert(bookBlocks).values([
        { bookId: book.id, type: 'list', position: 0, config: contributionsConfig },
        { bookId: book.id, type: 'list', position: 1, config: expensesConfig },
      ]);

      await tx.insert(activityLog).values({
        orgId: session.orgId,
        adminId: session.adminId,
        action: 'created project',
        targetType: 'project',
        targetId: project.id,
        summary: parsed.data.title,
        meta: { amount: null },
      });
    });
  } catch (err) {
    if (isUniqueViolation(err, 'projects_org_id_slug_key')) {
      return { error: { field: 'title', message: 'A project with that name already exists.' } };
    }
    throw err;
  }
}
