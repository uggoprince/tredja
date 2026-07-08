import { ProjectCard } from '@components';
import type { Project } from '@/types';

export function ProjectList({ slug, projects }: Readonly<{ slug: string; projects: Project[] }>) {
  return (
    <section id="projects">
      <div className="flex flex-col gap-3 mx-1 md:grid md:grid-cols-3 md:gap-4.5 md:mx-0">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} slug={slug} />
        ))}
      </div>
    </section>
  );
}
