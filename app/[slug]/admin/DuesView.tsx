'use client';

import { Icon } from '../../../components/Icon';
import { duesStats, naira } from '@/lib/helpers';
import { YearDues } from '@/types';
import { EditableDuesTable } from '../../../components/Table';
import { AdminStatCard } from '../../../components/Card';

function SummaryCards({ stats, year }: Readonly<{ stats: ReturnType<typeof duesStats>; year: number }>) {
  const ratio = stats.total ? Math.round((stats.paidCount / stats.total) * 100) : 0;
  return (
    <div className="cards">
      <AdminStatCard icon="coins" label="Total collected" value={naira(stats.collected)} meta={`of ${naira(stats.expected)} expected · ${year}`} />
      <AdminStatCard icon="check" label="Paid" value={<>{stats.paidCount}<span style={{ color: 'var(--faint)', fontSize: 16 }}> / {stats.total}</span></>}>
        <div className="ratiobar"><i style={{ width: ratio + '%' }} /></div>
      </AdminStatCard>
      <AdminStatCard icon="receipt" label="Outstanding" value={naira(stats.outstanding)} sm valueColor="var(--unpaid-ink)" meta={`${stats.unpaidCount} member${stats.unpaidCount === 1 ? '' : 's'} unpaid`} />
      <AdminStatCard icon="members" label="Entries" value={stats.total} meta={<>paid-to-unpaid · <b>{stats.paidCount}</b> : {stats.unpaidCount}</>} />
    </div>
  );
}

export function DuesView({ yearData, years, year, setYear, onToggleStatus, onEditCell, onAddRow, onAddColumn }: Readonly<{
  yearData: YearDues;
  years: number[];
  year: number;
  setYear: (y: number) => void;
  onToggleStatus: (id: string) => void;
  onEditCell: (id: string, key: string, value: string) => void;
  onAddRow: () => void;
  onAddColumn: (type: string) => void;
}>) {
  const stats = duesStats(yearData);
  return (
    <>
      <SummaryCards stats={stats} year={year} />
      <div className="book">
        <div className="block">
          <div className="block-head">
            <span className="grip"><Icon name="grip" size={16} /></span>
            <span className="b-title">Annual Dues</span>
            <span className="b-type">List</span>
            <span className="spacer" />
            <div className="ytabs">
              {years.map((y) => (
                <button key={y} className={'ytab' + (y === year ? ' active' : '')} onClick={() => setYear(y)}>{y}</button>
              ))}
            </div>
          </div>
          <div className="toolbar">
            <button className="tbtn" onClick={onAddRow}><Icon name="plus" size={14} className="ic" /> Add row</button>
            <button className="tbtn" onClick={() => onAddColumn('text')}><Icon name="plusCol" size={14} className="ic" /> Add column</button>
            <button className="tbtn ghost"><Icon name="filter" size={14} className="ic" /> Filter</button>
            <span className="spacer" />
            <div className="search"><Icon name="search" size={14} /><input placeholder="Find member…" /></div>
            <button className="tbtn ghost"><Icon name="download" size={14} className="ic" /> Export</button>
          </div>
          <EditableDuesTable columns={yearData.columns} rows={yearData.rows} onToggleStatus={onToggleStatus} onEditCell={onEditCell} onAddRow={onAddRow} onAddColumn={onAddColumn} />
        </div>
        <div className="ghost-block">
          <div className="gicon"><Icon name="note" size={20} /></div>
          <div>
            <div className="gt">Add a note or image block</div>
            <div className="gs">Books hold stacked blocks. Notes & images are coming soon.</div>
          </div>
          <div className="ghost-chips">
            <span>＋ Note</span>
            <span>＋ Image</span>
          </div>
        </div>
      </div>
    </>
  );
}
