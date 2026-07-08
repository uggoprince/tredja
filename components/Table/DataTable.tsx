'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DuesRow } from '@/types';
import { initialsOf, naira, fmtDate } from '@/lib/helpers';
import { Icon } from '../Icon';
import { StatusBadge } from '../StatusBadge';
import {
  TableHeader, TableBody, TableFooter,
  TableRow, TableHead, TableCell,
} from '../ui/table';

export interface ColDef<T = Record<string, unknown>> {
  key: string;
  label: string;
  align?: 'right';
  render: (value: unknown, row: T) => React.ReactNode;
}

export interface FooterConfig {
  label: string;
  value: number;
  note?: string;
}

export interface FilterOption<T> {
  label: string;
  predicate: (row: T) => boolean;
}

interface DataTableProps<T> {
  columns: ColDef<T>[];
  rows: T[];
  footer?: FooterConfig;
  searchPredicate?: (row: T, query: string) => boolean;
  filters?: FilterOption<T>[];
  onFilterChange?: (index: number | null) => void;
  detailsHref?: string;
}

export function DataTable<T>({ columns, rows, footer, searchPredicate, filters, onFilterChange, detailsHref }: Readonly<DataTableProps<T>>) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<number | null>(null);

  function setFilter(index: number | null) {
    setActiveFilter(index);
    onFilterChange?.(index);
  }

  const hasToolbar = searchPredicate || filters || detailsHref;
  const isFiltered = search !== '' || activeFilter !== null;

  const displayedRows = rows.filter((row) => {
    if (activeFilter !== null && filters) {
      if (!filters[activeFilter].predicate(row)) return false;
    }
    if (search && searchPredicate) {
      if (!searchPredicate(row, search)) return false;
    }
    return true;
  });

  const moneyCol = columns.find((c) => c.align === 'right');
  const moneyIdx = columns.findIndex((c) => c.align === 'right');
  const leftSpan = moneyIdx > 0 ? moneyIdx : 1;
  const rightSpan = columns.length - leftSpan - 1;

  const displayedTotal = moneyCol
    ? displayedRows.reduce((s, r) => s + (Number((r as Record<string, unknown>)[moneyCol.key]) || 0), 0)
    : (footer?.value ?? 0);

  const displayedFooter: FooterConfig | undefined = footer
    ? isFiltered
      ? { label: `${displayedRows.length} result${displayedRows.length === 1 ? '' : 's'}`, value: displayedTotal }
      : { ...footer, value: displayedTotal }
    : undefined;

  return (
    <div className="ppd-dues-card">
      {hasToolbar && (
        <div className="toolbar">
          {filters && (
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                className={'tbtn ghost' + (activeFilter === null ? ' active' : '')}
                onClick={() => setFilter(null)}
              >
                All
              </button>
              {filters.map((f, i) => (
                <button
                  key={f.label}
                  className={'tbtn ghost' + (activeFilter === i ? ' active' : '')}
                  onClick={() => setFilter(i)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
          <span className="spacer" />
          {searchPredicate && (
            <div className="search">
              <Icon name="search" size={14} />
              <input
                placeholder="Search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
          {detailsHref && (
            <Link href={detailsHref} className="tbtn">
              View Details <Icon name="chevR" size={13} className="ic" />
            </Link>
          )}
        </div>
      )}

      <div className="ppd-table-wrap">
        <table className="ppd-table tight">
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key + col.label} className={col.align === 'right' ? 'num' : ''}>
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {displayedRows.map((row, i) => (
              <TableRow key={i}>
                {columns.map((col) => (
                  <TableCell
                    key={col.key + col.label}
                    className={col.align === 'right' ? 'money' : ''}
                  >
                    {col.render((row as Record<string, unknown>)[col.key], row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {displayedRows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  style={{ textAlign: 'center', color: 'var(--muted-foreground)', padding: '28px 22px', fontFamily: 'var(--font-mono)', fontSize: 13 }}
                >
                  No results
                </TableCell>
              </TableRow>
            )}
          </TableBody>

          {displayedFooter && (
            <TableFooter>
              <TableRow>
                <TableCell colSpan={leftSpan} className="tot-label">{displayedFooter.label}</TableCell>
                <TableCell className="tot-val green">{naira(displayedFooter.value)}</TableCell>
                {rightSpan > 0 && (
                  <TableCell colSpan={rightSpan} className="tot-label">
                    {displayedFooter.note ?? ''}
                  </TableCell>
                )}
              </TableRow>
            </TableFooter>
          )}
        </table>
      </div>
    </div>
  );
}

// ── Column presets ────────────────────────────────────────────────────────────

function MemberCell({ name }: Readonly<{ name: string }>) {
  return (
    <div className="mcell">
      <span className="mav">{name ? initialsOf(name) : '—'}</span>
      <div className="mname">{name || '—'}</div>
    </div>
  );
}

export const Cols = {
  member: (): ColDef<DuesRow> => ({
    key: 'memberName',
    label: 'Member',
    render: (v) => <MemberCell name={v as string} />,
  }),

  unit: (): ColDef<DuesRow> => ({
    key: 'memberUnit',
    label: 'Unit',
    render: (v) => (v as string) || '—',
  }),

  money: <T = DuesRow>(key: string, label: string): ColDef<T> => ({
    key,
    label,
    align: 'right',
    render: (v) => naira(v as number),
  }),

  status: (): ColDef<DuesRow> => ({
    key: 'status',
    label: 'Status',
    render: (v) => <StatusBadge text={v as string} />,
  }),

  date: <T = DuesRow>(key: string, label: string): ColDef<T> => ({
    key,
    label,
    render: (v) => v
      ? <span className="date">{fmtDate(v as string)}</span>
      : <span style={{ color: 'var(--faint)' }}>—</span>,
  }),

  text: <T = DuesRow>(key: string, label: string): ColDef<T> => ({
    key,
    label,
    render: (v) => (v as string) || '—',
  }),
} as const;
