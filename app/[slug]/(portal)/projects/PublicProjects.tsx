import './projects.css';
import { naira } from '@/lib/helpers';
import { ProjectList } from './ProjectList';
import { Footer, StatCard } from '@components';
import type { Project } from '@/types';

export function PublicProjects({ slug, orgName, projects }: Readonly<{ slug: string; orgName: string; projects: Project[] }>) {
  const projRaised = projects.reduce((s, p) => s + p.raised, 0);
  const activeCount = projects.filter((p) => p.status === 'Active').length;

  return (
    <div className="flex-col h-full">
      <div className="flex-1 min-h-0 space-y-8">
        <div className="project-hero">
          <div className="project-hero-in">
            <h1>Projects</h1>
            <p>
              Every fund raised and every naira spent.
            </p>
            <div className="stats stats-3">
              <StatCard label="Total raised" value={naira(projRaised)} sub="across all projects" green />
              <StatCard label="Active projects" value={String(activeCount)} sub="currently in progress" />
              <StatCard label="Total projects" value={String(projects.length)} sub="active, completed & planned" />
            </div>
          </div>
        </div>
        <main className="project-main">
          <ProjectList slug={slug} projects={projects} />
        </main>
        <Footer orgName={orgName} slug={slug} />
      </div>
    </div>
  );
}
