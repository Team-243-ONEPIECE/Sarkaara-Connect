import { describe, expect, it } from 'vitest';
import { lastTwelveMonths, summarizeLedger } from './ledger';
import type { LedgerEntry } from '../db';
const months = ['2025-12', '2026-01', '2026-02', '2026-03', '2026-04'];
const entries = (...statuses: LedgerEntry['status'][]): LedgerEntry[] => statuses.map((status, i) => ({ schemeId: 'gruha', month: months[i], status }));
const summary = (items: LedgerEntry[]) => summarizeLedger(months, items, 2000);
describe('payment ledger', () => {
 it('treats no entries as unknown', () => expect(summary([])).toEqual({ missedCount: 0, estimatedAmount: 0, currentGap: null }));
 it('has no gap when all are received', () => expect(summary(entries('received','received','received','received','received')).currentGap).toBeNull());
 it('finds a trailing gap after a received month', () => expect(summary(entries('received','received','unknown','not_received','not_received')).currentGap).toEqual({ start:'2026-03', length:2 }));
 it('lets unknown break a run', () => expect(summary(entries('received','not_received','unknown','not_received')).currentGap).toEqual({ start:'2026-03', length:1 }));
 it('finds a gap when no month was received', () => expect(summary(entries('not_received','not_received')).currentGap).toEqual({ start:'2025-12', length:2 }));
 it('returns the latest of several gaps after the latest received month', () => expect(summary(entries('not_received','received','not_received','unknown','not_received')).currentGap).toEqual({ start:'2026-04', length:1 }));
 it('spans a year boundary in local time', () => { const result = lastTwelveMonths(new Date(2026, 0, 31, 23)); expect(result).toHaveLength(12); expect(result[0]).toBe('2025-02'); expect(result[11]).toBe('2026-01'); });
 it('calculates an estimate only for missed months', () => expect(summary(entries('received','not_received','unknown','not_received'))).toMatchObject({ missedCount:2, estimatedAmount:4000 }));
});
