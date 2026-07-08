import { DuesStats, YearDues } from "@/types";

export function naira(n: number | string | null | undefined, options: { decimals?: boolean } = {}): string {
  if (n == null || n === '') return '—';
  const num = typeof n === 'string' ? Number.parseFloat(n) : n;
  if (Number.isNaN(num)) return '—';
  if (options.decimals) {
    return '₦' + num.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return '₦' + Math.round(num).toLocaleString('en-NG');
}

export function nairaShort(n: number): string {
  if (n >= 1000000) return '₦' + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + 'M';
  if (n >= 1000) return '₦' + Math.round(n / 1000) + 'k';
  return '₦' + n;
}

export function fmtDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtDateShort(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function fmtWhen(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' · ' +
    d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function initialsOf(name: string): string {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export function duesStats(yearObj: YearDues): DuesStats {
  const rows = yearObj.rows;
  const paid = rows.filter((r) => r.status === 'Paid');
  const collected = paid.reduce((s, r) => s + (r.amount as number), 0);
  const expected = rows.reduce((s, r) => s + (r.amount as number), 0);
  return {
    collected,
    expected,
    outstanding: expected - collected,
    paidCount: paid.length,
    total: rows.length,
    unpaidCount: rows.length - paid.length,
  };
}

export function pctOf(raised: number, target: number): number {
  return target > 0 ? Math.round((raised / target) * 100) : 0;
}

export function statusClass(s: string): string {
  return s.toLowerCase();
}

/**
 * A new Dues book for `latestYear + 1` only opens once `latestYear` is nearly over
 * (from November 1 onward), so treasurers can't roll over a year that's still active.
 * The very first book ever (no prior years) is exempt — there's no active year to cut short.
 */
export function duesBookRollover(years: number[], now: Date = new Date()): {
  latestYear: number;
  nextYear: number;
  opensOn: Date;
  allowed: boolean;
} {
  const latestYear = years[0] ?? now.getFullYear() - 1;
  const nextYear = latestYear + 1;
  const opensOn = new Date(Date.UTC(latestYear, 10, 1));
  const allowed = years.length === 0 || now >= opensOn;
  return { latestYear, nextYear, opensOn, allowed };
}
