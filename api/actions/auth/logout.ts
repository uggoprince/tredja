'use server';

import { redirect } from 'next/navigation';
import { deleteSession } from '@/lib/auth/session';
import { paths } from '@/lib/paths';

export async function logout(slug: string): Promise<void> {
  await deleteSession();
  redirect(paths.orgAdminLogin(slug));
}
