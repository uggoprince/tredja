import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { PillButton } from '@/components/PillButton';
import { ProjectCard } from '@/components/Card';
import { paths } from '@/lib/paths';
import { getOrgBySlug } from '@/lib/orgs';
import { getAllDuesByYear } from '@/lib/queries/dues';
import { getProjects } from '@/lib/queries/projects';
import { DuesYearMatrix } from '../../dues/DuesYearMatrix';

export default async function YearDetailPage({ params }: Readonly<{ params: Promise<{ year: string; slug: string }> }>) {
  const { slug, year: yearParam } = await params;
  const org = await getOrgBySlug(slug);
  if (!org) notFound();

  const year = Number(yearParam);
  const [{ years: duesYears, byYear: duesByYear }, projects] = await Promise.all([
    getAllDuesByYear(org.id),
    getProjects(org.id),
  ]);
  const yearData = duesByYear[year];

  if (!yearData || !duesYears.includes(year)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 font-mono text-muted-foreground">
        <p className="text-[15px]">No data found for {yearParam || 'this year'}.</p>
        <Link href={paths.orgYears(slug)} className="inline-flex items-center gap-1.5 text-[13px] text-(--accent-ink) no-underline">
          <Icon name="chevL" size={14} /> Back to Years
        </Link>
      </div>
    );
  }

  const yearProjects = projects.filter((p) => new Date(p.started).getFullYear() === year);

  return (
    <div className="min-h-screen bg-(--paper)">

      {/* ── Breadcrumb bar ── */}
      <div className="py-3.25 px-4 md:px-10 flex items-center gap-2.5 bg-(--surface)">
        <Link href={paths.orgYears(slug)} className="inline-flex items-center gap-1.25 font-mono text-[12.5px] text-muted-foreground no-underline">
          <Icon name="chevL" size={13} /> Years
        </Link>
        <span className="text-(--faint) text-[13px]">/</span>
        <span className="font-mono text-[12.5px] font-semibold text-(--ink)">{year}</span>
        <div className="ml-auto flex gap-1.25">
          {duesYears.map((y) => (
            <PillButton key={y} active={y === year} href={paths.orgYear(slug, y)} value={y} />
          ))}
        </div>
      </div>

      {/* ── Main ── */}
      <div className="max-w-7xl mx-auto pt-9 px-4 md:px-10 pb-25 overflow-hidden">

        <h1 className="mt-0 mb-1 text-[22px] font-bold tracking-[-0.02em] text-(--ink)">
          {year} Overview
        </h1>
        <p className="mt-0 mb-5.5 text-[12.5px] text-muted-foreground">
          Dues and project activity · {org.name}
        </p>

        <DuesYearMatrix yearData={yearData} />

        <h2 className="mt-9 mb-3.5 text-[16px] font-bold tracking-[-0.01em] text-(--ink)">
          Projects started in {year}
        </h2>
        {yearProjects.length > 0 ? (
          <div className="flex flex-col gap-3 mx-1 md:grid md:grid-cols-3 md:gap-4.5 md:mx-0">
            {yearProjects.map((p) => (
              <ProjectCard key={p.id} project={p} slug={slug} />
            ))}
          </div>
        ) : (
          <div className="bg-(--surface) border border-dashed border-(--line-strong) rounded-lg py-7 px-5.5 text-center font-mono text-[13px] text-muted-foreground">
            No projects started in {year}
          </div>
        )}
      </div>
    </div>
  );
}
