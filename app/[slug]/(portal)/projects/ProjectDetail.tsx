'use client';

import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { Bar } from '@/components/Bar';
import { naira, fmtDate, fmtDateShort, pctOf, statusClass } from '@/lib/helpers';
import { paths } from '@/lib/paths';
import type { Project } from '@/types';

export function ProjectDetail({ project, slug }: Readonly<{ project: Project; slug: string }>) {
  const p = project;
  const pct = pctOf(p.raised, p.target);
  const totalIn = p.contributions.reduce((s, c) => s + c.amount, 0);
  const totalOut = p.expenses.reduce((s, e) => s + e.amount, 0);
  return (
    <section className="pt-2 px-4 md:pt-0 md:px-0">
      <Link href={paths.orgProjects(slug)} className="pp-back" style={{ marginLeft: 0, fontSize: 13, textDecoration: 'none' }}>
        <Icon name="chevL" size={15} />
        <span className="md:hidden">Projects</span>
        <span className="hidden md:inline">All projects</span>
      </Link>
      {/* Top: stacked on mobile, 2-col grid on desktop */}
      <div className="mt-2 md:mt-3.5 md:grid md:grid-cols-[1.4fr_1fr] md:gap-7.5 md:items-start">
        {/* Description column */}
        <div>
          <div className="flex justify-between items-center md:justify-start md:gap-3">
            <span className={'pstatus ' + statusClass(p.status)}>{p.status}</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              <span className="md:hidden">since {fmtDateShort(p.started)}</span>
              <span className="hidden md:inline">started {fmtDate(p.started)}</span>
            </span>
          </div>
          <div className="mt-1.5 md:mt-3.5 text-[21px] md:text-[32px] font-bold tracking-tight leading-[1.2] md:leading-[1.1]">{p.name}</div>
          <div className="mt-3 md:mt-3.5 text-[13.5px] md:text-[15px] leading-[1.55] md:leading-[1.6] text-(--ink-soft)">{p.description}</div>
        </div>
        {/* Progress column */}
        <div className="mt-4 md:mt-0 bg-(--surface) border border-(--line) rounded-lg shadow-(--shadow-card) p-4.5 md:p-5.5">
          {/* Mobile layout */}
          <div className="md:hidden">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[24px] font-bold tabular-nums">{naira(p.raised)}</span>
              <span className="font-mono text-[12px] text-muted-foreground">of {naira(p.target)}</span>
            </div>
            <Bar pct={pct} done={p.status === 'Completed'} />
            <div className="flex justify-between mt-2.25 font-mono text-[11.5px] text-muted-foreground">
              <span><b className="text-(--accent-ink)">{pct}%</b> funded</span>
              <span>{naira(Math.max(0, p.target - p.raised))} to go</span>
            </div>
          </div>
          {/* Desktop layout */}
          <div className="hidden md:block">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[30px] font-bold tabular-nums tracking-[-0.02em]">{naira(p.raised)}</span>
              <span className="font-mono text-[15px] font-semibold text-(--accent-ink)">{pct}%</span>
            </div>
            <div className="font-mono text-[12px] text-muted-foreground mt-1 mb-4">raised of {naira(p.target)} goal</div>
            <Bar pct={pct} done={p.status === 'Completed'} />
            <div className="grid grid-cols-3 gap-2.5 mt-4.5 pt-4 border-t border-(--line)">
              {[['In', naira(totalIn), 'text-(--paid-ink)'], ['Out', naira(totalOut), 'text-(--unpaid-ink)'], ['On hand', naira(totalIn - totalOut), '']].map(([label, val, color]) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted-foreground">{label}</span>
                  <span className={`font-mono text-[15px] font-semibold tabular-nums ${color}`}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Ledgers: stacked on mobile, side-by-side on desktop */}
      <div className="mt-3 md:mt-7.5 md:grid md:grid-cols-2 md:gap-4.5">
        <div className="ppd-ledger">
          <div className="lh"><span className="dot in" /> Contributions <span className="sum">{naira(totalIn)}</span></div>
          <div className="md:hidden">
            {p.contributions.map((c, i) => (
              <div className="pp-lrow" key={i}>
                <div className="lwho"><div className="n">{c.who}</div><div className="d">{fmtDate(c.date)}</div></div>
                <div className="lamt in">＋{naira(c.amount)}</div>
              </div>
            ))}
          </div>
          <table className="ppd-table tight hidden md:table">
            <tbody>
              {p.contributions.map((c, i) => (
                <tr key={i}>
                  <td className="mname">{c.who}</td>
                  <td className="date">{fmtDate(c.date)}</td>
                  <td className="money" style={{ color: 'var(--paid-ink)' }}>＋{naira(c.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ppd-ledger mt-3 md:mt-0">
          <div className="lh"><span className="dot out" /> Expenses <span className="sum">{naira(totalOut)}</span></div>
          <div className="md:hidden">
            {p.expenses.length === 0
              ? <div className="pp-lrow"><div className="lwho"><div className="d" style={{ fontStyle: 'italic' }}>No expenses yet.</div></div></div>
              : p.expenses.map((e, i) => (
                <div className="pp-lrow" key={i}>
                  <div className="lwho"><div className="n">{e.label}</div><div className="d">{fmtDate(e.date)}</div></div>
                  <div className="lamt out">－{naira(e.amount)}</div>
                </div>
              ))}
          </div>
          <table className="ppd-table tight hidden md:table">
            <tbody>
              {p.expenses.length === 0
                ? <tr><td className="date" style={{ fontStyle: 'italic' }}>No expenses recorded yet.</td></tr>
                : p.expenses.map((e, i) => (
                  <tr key={i}>
                    <td className="mname">{e.label}</td>
                    <td className="date">{fmtDate(e.date)}</td>
                    <td className="money" style={{ color: 'var(--unpaid-ink)' }}>－{naira(e.amount)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Mobile: balance on hand row */}
      <div className="md:hidden mt-3">
        <div className="ppd-ledger">
          <div className="pp-lrow" style={{ background: 'var(--surface-2)' }}>
            <div className="lwho"><div className="n">Balance on hand</div></div>
            <div className="lamt" style={{ fontWeight: 700 }}>{naira(totalIn - totalOut)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
