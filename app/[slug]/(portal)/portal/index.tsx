import './portal.css';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { naira, duesStats } from '@/lib/helpers';
import { Dues } from './Dues';
import { StatCard } from '@components';
import { Footer } from '@/components/Footer';
import { paths } from '@/lib/paths';
import type { Project, YearDues } from '@/types';
import type { orgs } from '@/db/schema';

type OrgRow = typeof orgs.$inferSelect;

export function PublicPortal({ slug, org, projects, duesYears, duesByYear }: Readonly<{
  slug: string;
  org: OrgRow;
  projects: Project[];
  duesYears: number[];
  duesByYear: Record<number, YearDues>;
}>) {
  const projRaised = projects.reduce((s, p) => s + p.raised, 0);
  const latestYear = duesYears[0];
  const latestYearData = latestYear ? duesByYear[latestYear] : undefined;
  const stats = latestYearData
    ? duesStats(latestYearData)
    : { collected: 0, expected: 0, outstanding: 0, paidCount: 0, total: 0, unpaidCount: 0 };

  return (
    <div className="portal-scroll space-y-6">
        <div className="pt-6 px-0 border-b-0 border-(--line)">
          <div className="mx-auto">
            <div className="ppd-eyebrow md:hidden">{org.name}</div>
            <h1 className="portal-h1">Every penny, in the open.</h1>
            <p className="portal-desc">
              {org.name} keeps its dues and project funds public, so the whole congregation
              can see what comes in and where it goes.
            </p>

            <div className="ppd-stats">
              <StatCard
                label={`Collected · ${latestYear ?? ''}`}
                value={naira(stats.collected)}
                sub={'of ' + naira(stats.expected) + ' expected'}
                green
                tint="green"
              />
              <StatCard
                label="Members paid"
                value={stats.paidCount + ' / ' + stats.total}
                sub={stats.unpaidCount + ' outstanding'}
                tint="blue"
              />
              <StatCard
                label="Raised for projects"
                value={naira(projRaised)}
                sub={projects.length + ' active & past'}
                tint="amber"
              />
              <StatCard
                label="Treasurer"
                value={org.treasurerName || '—'}
                sub="Updated weekly"
                tint="purple"
              />
            </div>
          </div>
        </div>

        <main className="w-full">
          <Dues slug={slug} duesYears={duesYears} duesByYear={duesByYear} />
        </main>

        <div className="pp-proj-cta md:hidden">
          <Link href={paths.orgProjects(slug)} className="pp-proj-link">
            View projects <Icon name="chevR" size={14} />
          </Link>
        </div>

        <Footer orgName={org.name} slug={slug} />

      </div>
  );
}
