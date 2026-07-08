'use server';

import { redirect } from 'next/navigation';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { orgs, admins } from '@/db/schema';
import { verifyPassword } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';
import { loginSchema } from '@/form-schemas/auth';
import type { LoginInput, ActionError } from '@/types/auth';
import { paths } from '@/lib/paths';

export type LoginState = { error: ActionError<keyof LoginInput> } | undefined;

export async function login(orgSlug: string, data: LoginInput): Promise<LoginState> {
  const parsed = loginSchema.safeParse(data);
  if (!parsed.success) {
    return { error: { message: 'Enter your username and password.' } };
  }
  const { username, password } = parsed.data;

  const invalidMessage = { error: { message: 'Invalid username or password.' } };

  const [org] = await db.select().from(orgs).where(eq(orgs.slug, orgSlug)).limit(1);
  if (!org) return invalidMessage;

  const [admin] = await db.select().from(admins)
    .where(and(eq(admins.orgId, org.id), eq(admins.username, username)))
    .limit(1);
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    return invalidMessage;
  }

  await createSession({ adminId: admin.id, orgId: org.id, role: admin.role });
  redirect(paths.orgAdmin(orgSlug));
}
