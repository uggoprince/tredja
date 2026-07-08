import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { naira, fmtDateShort, pctOf, statusClass } from '@/lib/helpers';
import { paths } from '@/lib/paths';
import type { Project } from '@/types';

function Amount({ value, className = '' }: Readonly<{ value: number | null | undefined; className?: string }>) {
  if (value == null) return <span className={className}>—</span>;
  const formatted = naira(value); // "₦2,870,000"
  return (
    <span className={`tabular-nums whitespace-nowrap ${className}`}>
      <span className="mr-[0.1em] text-[0.78em] font-normal text-muted-foreground">{formatted[0]}</span>
      {formatted.slice(1)}
    </span>
  );
}

export function ProjectCard({ project: p, slug }: Readonly<{ project: Project; slug: string }>) {
  const pct = pctOf(p.raised, p.target);
  const done = p.status === 'Completed';

  const size = 84, sw = 8;
  const r = size / 2 - sw / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
  let arcStroke = 'var(--faint)';
  let borderColor = 'var(--line)';
  if (done) { arcStroke = 'var(--paid)'; borderColor = 'var(--color-success-300)'; }
  else if (pct >= 75) { arcStroke = 'var(--color-primary-500)'; borderColor = 'var(--color-primary-300)'; }

  return (
    <Link
      href={paths.orgProject(slug, p.id)}
      style={{ borderColor }}
      className="flex cursor-pointer flex-col gap-2.5 rounded-lg border p-5
                 bg-linear-to-tr from-white to-primary-50
                 shadow-(--shadow-card) transition-all duration-150
                 hover:-translate-y-0.75 hover:border-(--line-strong) hover:shadow-(--shadow-pop)
                 no-underline text-inherit"
    >
      <div className="flex items-center justify-between">
        <span className={'pstatus ' + statusClass(p.status)}>{p.status}</span>
        <span className="font-mono text-[10.5px] text-muted-foreground">since {fmtDateShort(p.started)}</span>
      </div>

      <h3 className="text-[16.5px] font-semibold leading-tight tracking-[-0.01em] text-(--ink)">{p.name}</h3>
      <p className="text-[12.5px] leading-snug text-muted-foreground line-clamp-2">{p.summary}</p>

      <div className="flex items-center gap-4.5 flex-wrap">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={sw} />
            <circle
              cx={size / 2} cy={size / 2} r={r} fill="none"
              stroke={arcStroke} strokeWidth={sw} strokeLinecap="round"
              strokeDasharray={c} strokeDashoffset={off}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-[19px] font-semibold tracking-[-0.02em] tabular-nums text-(--ink)">{pct}%</span>
            <span className="mt-px font-mono text-[8.5px] uppercase tracking-widest text-muted-foreground">
              {done ? 'complete' : 'funded'}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2.75">
          <div>
            <div className="font-mono text-[9.5px] uppercase tracking-widest text-muted-foreground">Raised</div>
            <Amount value={p.raised} className="mt-0.5 font-mono text-[16px] font-semibold text-(--ink)" />
          </div>
          <div>
            <div className="font-mono text-[9.5px] uppercase tracking-widest text-muted-foreground">Goal</div>
            <Amount value={p.target} className="mt-0.5 font-mono text-[13px] font-medium text-(--ink-soft)" />
          </div>
        </div>
      </div>

      <div className="mt-0.5 border-t border-(--line) pt-3 flex items-center gap-1.25 font-mono text-[11.5px] font-medium text-(--accent-ink)">
        View ledger
        <Icon name="chevR" size={14} />
      </div>
    </Link>
  );
}
