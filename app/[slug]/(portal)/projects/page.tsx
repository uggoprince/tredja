import { notFound } from 'next/navigation';
import { PublicProjects } from './PublicProjects';
import { getOrgBySlug } from '@/lib/orgs';
import { getProjects } from '@/lib/queries/projects';

export default async function ProjectsPage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const org = await getOrgBySlug(slug);
  if (!org) notFound();

  const projects = await getProjects(org.id);

  return <PublicProjects slug={slug} orgName={org.name} projects={projects} />;
}
