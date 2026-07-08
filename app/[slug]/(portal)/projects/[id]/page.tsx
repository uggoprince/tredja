import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProjectDetail } from '../ProjectDetail';
import { Icon } from '@/components/Icon';
import { Footer } from '@components';
import { paths } from '@/lib/paths';
import { getOrgBySlug } from '@/lib/orgs';
import { getProject } from '@/lib/queries/projects';
import '../projects.css';

export default async function ProjectPage({ params }: Readonly<{ params: Promise<{ id: string; slug: string }> }>) {
  const { id, slug } = await params;
  const org = await getOrgBySlug(slug);
  if (!org) notFound();

  const project = await getProject(org.id, id);

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 font-mono text-(--muted-foreground)">
        <p className="text-[15px]">Project not found.</p>
        <Link href={paths.orgProjects(slug)} className="inline-flex items-center gap-1.5 text-[13px] text-(--accent-ink) no-underline">
          <Icon name="chevL" size={14} /> Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-col h-full">
      <div className="flex-1 min-h-0">
        <main className="project-main">
          <ProjectDetail project={project} slug={slug} />
        </main>
        <Footer orgName={org.name} slug={slug} />
      </div>
    </div>
  );
}
