import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { naira } from '@/lib/helpers';
import { paths } from '@/lib/paths';
import { StatItem } from './StatItem';

type Props = {
  slug: string;
  year: number;
  current?: boolean;
  collected: number;
  paidCount: number;
  total: number;
  projectCount: number;
  projectRaised: number;
};

export function YearCard({ slug, year, current, collected, paidCount, total, projectCount, projectRaised }: Readonly<Props>) {
  return (
    <Link
      href={paths.orgYear(slug, year)}
      className="flex cursor-pointer flex-col gap-3.5 rounded-lg border border-(--line) p-5
                 bg-linear-to-tr from-white to-primary-50
                 shadow-(--shadow-card) transition-all duration-150
                 hover:-translate-y-0.75 hover:border-(--line-strong) hover:shadow-(--shadow-pop)
                 no-underline text-inherit"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[22px] font-bold tracking-[-0.02em] text-(--ink)">{year}</span>
        {current && <span className="pstatus active">Current</span>}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <StatItem label="Collected" value={naira(collected)} green />
        <StatItem label="Paid members" value={`${paidCount} / ${total}`} />
      </div>

      <div className="text-[12.5px] text-muted-foreground">
        {projectCount > 0
          ? `${projectCount} project${projectCount === 1 ? '' : 's'} · ${naira(projectRaised)} raised`
          : 'No projects started this year'}
      </div>

      <div className="mt-0.5 border-t border-(--line) pt-3 flex items-center gap-1.25 font-mono text-[11.5px] font-medium text-(--accent-ink)">
        View year
        <Icon name="chevR" size={14} />
      </div>
    </Link>
  );
}
