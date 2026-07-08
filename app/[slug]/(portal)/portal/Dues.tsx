'use client';

import './dues.css';
import { useState } from 'react';
import { StatItem } from '@/components/Card';
import { PillButton } from '@/components/PillButton';
import { DataTable, Cols } from '@/components/Table';
import { naira, nairaShort, duesStats } from '@/lib/helpers';
import { paths } from '@/lib/paths';
import type { YearDues } from '@/types';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Column configs — swap in or out any preset from Cols
const MONTHLY_COLS = [
  Cols.member(),
  Cols.unit(),
  Cols.money('amount', 'Amount'),
  Cols.date('paidOn', 'Paid on'),
  Cols.text('method', 'Method'),
];

const ANNUAL_COLS = [
  Cols.member(),
  Cols.unit(),
  Cols.money('amount', 'Dues'),
  Cols.status(),
  Cols.date('paidOn', 'Paid on'),
];

const EMPTY_YEAR_DUES: YearDues = { rate: 0, columns: [], rows: [] };

export function Dues({ slug, duesYears, duesByYear }: Readonly<{
  slug: string;
  duesYears: number[];
  duesByYear: Record<number, YearDues>;
}>) {
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth();

  const [viewYear, setViewYear] = useState(curYear);
  const [viewMonth, setViewMonth] = useState(curMonth);
  const [duesYear, setDuesYear] = useState(duesYears[0] ?? curYear);

  const isCurrentMonth = viewYear === curYear && viewMonth === curMonth;
  const minYear = duesYears.length ? Math.min(...duesYears) : curYear;

  function prevMonth() {
    if (viewMonth === 0) {
      if (viewYear <= minYear) return;
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (isCurrentMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  // Monthly: paid rows whose paidOn falls in the selected month/year
  const yearObj = duesByYear[viewYear] ?? duesByYear[duesYears[0]];
  const monthRows = (yearObj?.rows ?? []).filter((r) => {
    if (!r.paidOn) return false;
    const d = new Date(r.paidOn);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  });
  const monthCollected = monthRows.reduce((s, r) => s + (r.amount), 0);

  // Annual
  const annualYearObj = duesByYear[duesYear] ?? EMPTY_YEAR_DUES;
  const stats = duesStats(annualYearObj);
  const ratio = stats.total ? Math.round((stats.paidCount / stats.total) * 100) : 0;

  return (
    <section className="md:scroll-mt-16" id="dues">

      {/* Desktop section eyebrow */}
      <div className="">
        <h2 className="ppd-dues-h2">Annual dues</h2>
      </div>

      {/* ── Monthly receipts ── */}
      <div className="pp-month-sec">
        <div className="hidden md:block pp-month-eyebrow">Monthly receipts</div>

        <div className="pp-month-nav">
          <button
            className="pp-mnav-btn"
            onClick={prevMonth}
            disabled={viewYear <= minYear && viewMonth === 0}
            aria-label="Previous month"
          >
            ‹
          </button>
          <span className="pp-month-label">{MONTH_NAMES[viewMonth]} {viewYear}</span>
          <button
            className="pp-mnav-btn"
            onClick={nextMonth}
            disabled={isCurrentMonth}
            aria-label="Next month"
          >
            ›
          </button>
          {!isCurrentMonth && (
            <button
              className="pp-cur-month"
              onClick={() => { setViewYear(curYear); setViewMonth(curMonth); }}
            >
              Current month →
            </button>
          )}
        </div>

        {monthRows.length > 0 ? (
          <>
            <div className="pp-month-stat">
              <span className="pp-month-count">
                {monthRows.length} payment{monthRows.length === 1 ? '' : 's'}
              </span>
              <span className="pp-month-amt">{naira(monthCollected)}</span>
            </div>
            <DataTable
              columns={MONTHLY_COLS}
              rows={monthRows}
              footer={{
                label: `${monthRows.length} payment${monthRows.length === 1 ? '' : 's'} · ${MONTH_NAMES[viewMonth]}`,
                value: monthCollected,
              }}
            />
          </>
        ) : (
          <div className="pp-month-empty">
            No payments recorded in {MONTH_NAMES[viewMonth]} {viewYear}
          </div>
        )}
      </div>

      {/* ── Annual dues ── */}
      <div className="pp-annual-sec">
        {/* Desktop: sub-label + year tabs */}
        <div className="flex pp-annual-head flex-wrap gap-4">
          <span className="pp-annual-title">Full year overview</span>
          <div className="ppd-ytabs">
            {duesYears.map((y) => (
              <PillButton key={y} active={y === duesYear} onClick={() => setDuesYear(y)} value={y} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-0.5 mx-1 mb-4">
          <StatItem label="Collected" value={nairaShort(stats.collected)} green />
          <StatItem
            label="Paid members"
            value={
              <>{stats.paidCount}<span style={{ color: 'var(--faint)', fontSize: 13 }}> / {stats.total}</span></>
            }
          />
        </div>

        <DataTable
          columns={ANNUAL_COLS}
          rows={annualYearObj.rows}
          footer={{
            label: `Total · ${stats.paidCount} of ${stats.total} paid`,
            value: stats.collected,
            note: `${naira(stats.outstanding)} outstanding`,
          }}
          searchPredicate={(row, q) => row.memberName.toLowerCase().includes(q.toLowerCase())}
          filters={[
            { label: 'Paid', predicate: (r) => r.status === 'Paid' },
            { label: 'Unpaid', predicate: (r) => r.status !== 'Paid' },
          ]}
          detailsHref={paths.orgDuesYear(slug, duesYear)}
        />

        <div className="text-center font-mono text-[11px] text-muted-foreground pt-3 pb-1">
          {ratio}% of {stats.total} members paid · {naira(stats.outstanding)} outstanding
        </div>
      </div>

    </section>
  );
}
