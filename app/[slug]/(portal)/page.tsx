import { notFound } from 'next/navigation';
import { PublicPortal } from './portal';
import { getOrgBySlug } from '@/lib/orgs';
import { getProjects } from '@/lib/queries/projects';
import { getAllDuesByYear } from '@/lib/queries/dues';

export default async function Home({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const org = await getOrgBySlug(slug);
  if (!org) notFound();

  const [projects, { years: duesYears, byYear: duesByYear }] = await Promise.all([
    getProjects(org.id),
    getAllDuesByYear(org.id),
  ]);

  return <PublicPortal slug={slug} org={org} projects={projects} duesYears={duesYears} duesByYear={duesByYear} />;
}
