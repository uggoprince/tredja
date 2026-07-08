import './years.css';
import { duesStats, naira } from '@/lib/helpers';
import { YearCard, StatCard, Footer } from '@components';
import type { Project, YearDues } from '@/types';

export function PublicYears({ slug, orgName, projects, duesYears, duesByYear }: Readonly<{
  slug: string;
  orgName: string;
  projects: Project[];
  duesYears: number[];
  duesByYear: Record<number, YearDues>;
}>) {
  const curYear = new Date().getFullYear();

  const totalCollected = duesYears.reduce((s, y) => s + duesStats(duesByYear[y]).collected, 0);
  const totalProjectsRaised = projects.reduce((s, p) => s + p.raised, 0);

  return (
    <div className="flex-col h-full">
      <div className="flex-1 min-h-0 space-y-8">
        <div className="year-hero">
          <div className="year-hero-in">
            <h1>Every year, accounted for.</h1>
            <p>Browse dues collection and project activity, year by year.</p>
            <div className="year-stats">
              <StatCard label="Total collected" value={naira(totalCollected)} sub="across all years" green />
              <StatCard label="Total raised" value={naira(totalProjectsRaised)} sub="for projects" />
              <StatCard label="Years on record" value={String(duesYears.length)} sub="dues history" />
            </div>
          </div>
        </div>
        <main className="year-main">
          <section id="years">
            <div className="flex flex-col gap-3 mx-1 md:grid md:grid-cols-3 md:gap-4.5 md:mx-0">
              {duesYears.map((year) => {
                const stats = duesStats(duesByYear[year]);
                const yearProjects = projects.filter((p) => new Date(p.started).getFullYear() === year);
                const projectRaised = yearProjects.reduce((s, p) => s + p.raised, 0);
                return (
                  <YearCard
                    key={year}
                    slug={slug}
                    year={year}
                    current={year === curYear}
                    collected={stats.collected}
                    paidCount={stats.paidCount}
                    total={stats.total}
                    projectCount={yearProjects.length}
                    projectRaised={projectRaised}
                  />
                );
              })}
            </div>
          </section>
        </main>
        <Footer orgName={orgName} slug={slug} />
      </div>
    </div>
  );
}
