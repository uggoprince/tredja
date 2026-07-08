import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { PillButton } from '@/components/PillButton';
import { paths } from '@/lib/paths';
import { getOrgBySlug } from '@/lib/orgs';
import { getAllDuesByYear } from '@/lib/queries/dues';
import { DuesYearMatrix } from '../DuesYearMatrix';

export default async function DuesYearPage({ params }: Readonly<{ params: Promise<{ year: string; slug: string }> }>) {
  const { slug, year: yearParam } = await params;
  const org = await getOrgBySlug(slug);
  if (!org) notFound();

  const year = Number(yearParam);
  const { years: duesYears, byYear: duesByYear } = await getAllDuesByYear(org.id);
  const yearData = duesByYear[year];

  if (!yearData || !duesYears.includes(year)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 font-mono text-muted-foreground">
        <p className="text-[15px]">No dues data found for {yearParam || 'this year'}.</p>
        <Link href={paths.orgDuesAnchor(slug)} className="inline-flex items-center gap-1.5 text-[13px] text-(--accent-ink) no-underline">
          <Icon name="chevL" size={14} /> Back to Annual Dues
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">

      {/* ── Breadcrumb bar ── */}
      <div className="py-3.25 px-4 md:px-10 flex items-center gap-2.5">
        <Link href={paths.orgDuesAnchor(slug)} className="inline-flex items-center gap-1.25 font-mono text-[12.5px] text-muted-foreground no-underline">
          <Icon name="chevL" size={13} /> Annual Dues
        </Link>
        <span className="text-(--faint) text-[13px]">/</span>
        <span className="font-mono text-[12.5px] font-semibold text-(--ink)">{year}</span>
        <div className="ml-auto flex gap-1.25">
          {duesYears.map((y) => (
            <PillButton key={y} active={y === year} href={paths.orgDuesYear(slug, y)} value={y} />
          ))}
        </div>
      </div>

      {/* ── Main ── */}
      <div className="max-w-7xl mx-auto pt-9 px-4 md:px-10 pb-25 overflow-hidden">

        <h1 className="mt-0 mb-1 text-[22px] font-bold tracking-[-0.02em] text-(--ink)">
          {year} Annual Dues
        </h1>
        <p className="mt-0 mb-5.5 text-[12.5px] text-muted-foreground">
          Member payment records · {org.name}
        </p>

        <DuesYearMatrix yearData={yearData} />
      </div>
    </div>
  );
}
