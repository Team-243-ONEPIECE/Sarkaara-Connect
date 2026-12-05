import type { LedgerEntry } from '../db';

export function lastTwelveMonths(now = new Date()): string[] {
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
}

export function summarizeLedger(months: string[], entries: LedgerEntry[], amount: number) {
  const statuses = new Map(entries.map(entry => [entry.month, entry.status]));
  const missedCount = months.filter(month => statuses.get(month) === 'not_received').length;
  let currentGap: { start: string; length: number } | null = null;
  let run: { start: string; length: number } | null = null;
  for (const month of months) {
    const status = statuses.get(month) ?? 'unknown';
    if (status === 'received') { currentGap = null; run = null; }
    else if (status === 'not_received') {
      run = run === null ? { start: month, length: 1 } : { start: (run as { start: string; length: number }).start, length: (run as { start: string; length: number }).length + 1 };
      currentGap = run;
    } else { run = null; }
  }
  return { missedCount, estimatedAmount: missedCount * amount, currentGap };
}
