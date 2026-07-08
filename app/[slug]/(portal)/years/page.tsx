import { notFound } from 'next/navigation';
import { PublicYears } from './PublicYears';
import { getOrgBySlug } from '@/lib/orgs';
import { getProjects } from '@/lib/queries/projects';
import { getAllDuesByYear } from '@/lib/queries/dues';

export default async function YearsPage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const org = await getOrgBySlug(slug);
  if (!org) notFound();

  const [projects, { years: duesYears, byYear: duesByYear }] = await Promise.all([
    getProjects(org.id),
    getAllDuesByYear(org.id),
  ]);

  return <PublicYears slug={slug} orgName={org.name} projects={projects} duesYears={duesYears} duesByYear={duesByYear} />;
}
