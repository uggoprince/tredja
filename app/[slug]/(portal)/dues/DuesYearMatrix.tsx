'use client';

import { useMemo, useState } from 'react';
import { duesStats, naira } from '@/lib/helpers';
import type { DuesRow, YearDues } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { StatItem } from '@/components/Card';
import { DataTable, Cols, type ColDef } from '@/components/Table';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function DuesYearMatrix({ yearData }: Readonly<{ yearData: YearDues }>) {
  const [filterIndex, setFilterIndex] = useState<number | null>(null);
  const stats = duesStats(yearData);

  const matrixCols = useMemo((): ColDef<DuesRow>[] => [
    Cols.member(),
    Cols.unit(),
    ...MONTHS.map((month, i): ColDef<DuesRow> => ({
      key: `_month_${i}`,
      label: month,
      render: (_, row) => {
        const d = row.paidOn ? new Date(row.paidOn as string) : null;
        const isPaidThisMonth = d !== null && d.getMonth() === i;
        if (isPaidThisMonth)
          return filterIndex === 1
            ? <div className="flex justify-center text-muted-foreground text-[12px]">—</div>
            : <div className="flex justify-center"><StatusBadge text="Paid" /></div>;
        if (row.status === 'Paid' && filterIndex === 0)
          return <div className="flex justify-center text-muted-foreground text-[12px]">—</div>;
        return <div className="flex justify-center"><StatusBadge text="Unpaid" /></div>;
      },
    })),
    Cols.status(),
    Cols.money('amount', 'Amount'),
  ], [filterIndex]);

  return (
    <>
      <div className="grid grid-cols-4 gap-3 mb-6">
        <StatItem label="Collected" value={naira(stats.collected)} green />
        <StatItem label="Outstanding" value={<span className="text-(--unpaid-ink)">{naira(stats.outstanding)}</span>} />
        <StatItem label="Paid members" value={`${stats.paidCount} / ${stats.total}`} />
        <StatItem label="Annual rate" value={naira(yearData.rate)} />
      </div>

      <DataTable
        columns={matrixCols}
        rows={yearData.rows}
        onFilterChange={setFilterIndex}
        footer={{
          label: `Total · ${stats.paidCount} / ${stats.total} paid`,
          value: stats.collected,
          note: `${naira(stats.outstanding)} outstanding`,
        }}
        searchPredicate={(row, q) => row.memberName.toLowerCase().includes(q.toLowerCase())}
        filters={[
          { label: 'Paid', predicate: (r) => r.status === 'Paid' },
          { label: 'Unpaid', predicate: () => true },
        ]}
      />
    </>
  );
}
