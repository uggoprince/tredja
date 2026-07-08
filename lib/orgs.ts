import 'server-only';
import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orgs } from '@/db/schema';

export const getOrgBySlug = cache(async (slug: string) => {
  const [org] = await db.select().from(orgs).where(eq(orgs.slug, slug)).limit(1);
  return org ?? null;
});
