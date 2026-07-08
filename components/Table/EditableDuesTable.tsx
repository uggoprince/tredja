'use client';

import './style.css';
import { useState, useEffect } from 'react';
import { Icon } from '../Icon';
import { fmtDate, initialsOf, naira } from '@/lib/helpers';
import { DuesColumn, DuesRow } from '@/types';
import { StatusBadge } from '../StatusBadge';
import {
  TableHeader, TableBody, TableFooter,
  TableRow, TableHead, TableCell,
} from '../ui/table';

export const TYPE_LABEL: Record<string, string> = {
  text: 'Text', money: 'Money', number: 'Number', status: 'Status', date: 'Date',
};

export function EditCell({ value, type, onCommit, placeholder }: Readonly<{
  value: string | number;
  type: string;
  onCommit: (v: string) => void;
  placeholder?: string;
}>) {
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(String(value ?? ''));

  useEffect(() => { setV(String(value ?? '')); }, [value]);

  if (editing) {
    return (
      <input
        autoFocus
        value={v}
        onChange={(e) => setV(e.target.value)}
        onBlur={() => { setEditing(false); onCommit(v); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { (e.target as HTMLInputElement).blur(); }
          if (e.key === 'Escape') { setV(String(value ?? '')); setEditing(false); }
        }}
        style={{
          font: 'inherit', width: '100%', border: '1px solid var(--accent)',
          borderRadius: 5, padding: '4px 7px', outline: 'none',
          background: 'var(--surface)', color: 'var(--ink)',
          fontFamily: type === 'money' ? 'var(--font-mono)' : 'var(--font-sans)',
          textAlign: type === 'money' ? 'right' : 'left',
        }}
      />
    );
  }
  const isEmpty = value === '' || value == null;
  const display = isEmpty
    ? <span style={{ color: 'var(--faint)' }}>{placeholder || '—'}</span>
    : (type === 'money' ? naira(Number(value)) : String(value));

  return (
    <span onClick={() => setEditing(true)} style={{ cursor: 'text', display: 'inline-block', minWidth: 30 }}>
      {display}
    </span>
  );
}


export function EditableDuesTable({ columns, rows, onToggleStatus, onEditCell, onAddRow, onAddColumn }: Readonly<{
  columns: DuesColumn[];
  rows: DuesRow[];
  onToggleStatus: (id: string) => void;
  onEditCell: (id: string, key: string, value: string) => void;
  onAddRow: () => void;
  onAddColumn: (type: string) => void;
}>) {
  const [addColOpen, setAddColOpen] = useState(false);
  const moneyTotal = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);

  return (
    <div className="tbl-wrap">
      <table className="dues">
        <TableHeader>
          <TableRow>
            {columns.map((c) => (
              <TableHead key={c.key} className={c.type === 'money' || c.type === 'number' ? 'num' : ''} style={{ minWidth: c.w }}>
                <span className="th-in">
                  {c.label}
                  <span className="type-dot">{c.type[0].toUpperCase()}</span>
                </span>
              </TableHead>
            ))}
            <TableHead className="addcol" style={{ position: 'relative' }}>
              <span onClick={() => setAddColOpen((o) => !o)} title="Add column">
                <Icon name="plusCol" size={16} />
              </span>
              {addColOpen && (
                <div className="col-menu">
                  <div className="col-menu-h">New column</div>
                  {['text', 'money', 'number', 'status', 'date'].map((t) => (
                    <button key={t} onClick={() => { onAddColumn(t); setAddColOpen(false); }}>
                      <span className="ct-dot" style={{
                        background: t === 'text' ? '#8c7f6a' : t === 'money' ? 'var(--paid)' : t === 'number' ? 'var(--accent)' : t === 'status' ? 'var(--unpaid)' : '#6a7d8c'
                      }} />
                      {TYPE_LABEL[t]}
                    </button>
                  ))}
                </div>
              )}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => {
            return (
              <TableRow key={r.id}>
                {columns.map((c) => {
                  if (c.type === 'member') {
                    return (
                      <TableCell key={c.key}>
                        <div className="mcell">
                          <span className="mav">{r.memberName ? initialsOf(r.memberName) : '—'}</span>
                          <div>
                            <div className="mname">{r.memberName || '—'}</div>
                            <div className="munit">{r.memberUnit || ''}</div>
                          </div>
                        </div>
                      </TableCell>
                    );
                  }
                  if (c.type === 'status') {
                    return (
                      <TableCell key={c.key}>
                        <StatusBadge text={(r[c.key] as string) || 'Unpaid'} onClick={() => onToggleStatus(String(r.id))} />
                      </TableCell>
                    );
                  }
                  if (c.type === 'money') {
                    return (
                      <TableCell key={c.key} className="money">
                        <EditCell value={r[c.key]} type="money" onCommit={(v) => onEditCell(r.id as string, c.key, v.replace(/[^\d.]/g, ''))} />
                      </TableCell>
                    );
                  }
                  if (c.type === 'date') {
                    return <TableCell key={c.key} className="date">{r[c.key] ? fmtDate(r[c.key] as string) : <span style={{ color: 'var(--faint)' }}>—</span>}</TableCell>;
                  }
                  return (
                    <TableCell key={c.key} className={c.type === 'number' ? 'money' : 'text-cell'}>
                      <EditCell value={r[c.key]} type={c.type === 'number' ? 'money' : 'text'} onCommit={(v) => onEditCell(r.id as string, c.key, v)} placeholder="Add…" />
                    </TableCell>
                  );
                })}
                <TableCell />
              </TableRow>
            );
          })}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell className="tot-label">Total · {rows.length} members</TableCell>
            {columns.slice(1).map((c) => {
              if (c.type === 'money') return <TableCell key={c.key} className="tot-val green">{naira(moneyTotal)}</TableCell>;
              if (c.type === 'status') {
                const paid = rows.filter((r) => r.status === 'Paid').length;
                return <TableCell key={c.key} style={{ textAlign: 'left' }}><span className="tot-label">{paid} paid · {rows.length - paid} unpaid</span></TableCell>;
              }
              return <TableCell key={c.key} />;
            })}
            <TableCell />
          </TableRow>
        </TableFooter>
      </table>
      <div className="addrow" onClick={onAddRow}>
        <Icon name="plus" size={15} /> Add member to this book
      </div>
    </div>
  );
}
