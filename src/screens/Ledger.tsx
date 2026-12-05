import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import rule from '../../rules/gruha_lakshmi.json';
import { db, type LedgerEntry } from '../db';
import { LoadingState } from '../components/LoadingState';
import { invalidateSampleSignal } from '../db/sample';
import { lastTwelveMonths, summarizeLedger } from '../engine/ledger';

type Status = LedgerEntry['status'];
const statuses: Status[] = ['received', 'not_received', 'unknown'];
export function Ledger({ scheme, onError }: { scheme: string; onError: () => void }) {
  const { t, i18n } = useTranslation();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const months = lastTwelveMonths();
  useEffect(() => {
    let active = true;
    setLoading(true);
    db.ledger.where('schemeId').equals(scheme).toArray().then(rows => { if (active) setEntries(rows); }).catch(onError).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [scheme, onError]);
  async function update(month: string, status: Status) {
    setBusy(true);
    try {
      await invalidateSampleSignal();
      await db.transaction('rw', db.ledger, async () => {
        const existing = await db.ledger.where('[schemeId+month]').equals([scheme, month]).first();
        await db.ledger.put({ ...existing, schemeId: scheme, month, status, sample: false });
      });
      setEntries(await db.ledger.where('schemeId').equals(scheme).toArray());
    } catch { onError(); } finally { setBusy(false); }
  }
  async function replace(sample: boolean) {
    if (!window.confirm(t(sample ? 'confirmSample' : 'confirmClear'))) return;
    setBusy(true);
    try {
      await invalidateSampleSignal();
      await db.transaction('rw', db.ledger, async () => {
        await db.ledger.where('schemeId').equals(scheme).delete();
        if (sample) await db.ledger.bulkAdd(months.map((month, index) => ({ schemeId: scheme, month, status: index < 8 ? 'received' : index === 8 ? 'unknown' : 'not_received', sample: true })));
      });
      setEntries(await db.ledger.where('schemeId').equals(scheme).toArray());
    } catch { onError(); } finally { setBusy(false); }
  }
  if (!scheme) return <p>{t('selectSchemeLedger')}</p>;
  if (scheme === 'scholarship') return <p>{t('scholarshipInfo')}</p>;
  if (loading) return <LoadingState/>;
  const summary = summarizeLedger(months, entries, rule.amount_inr);
  return <div className="space-y-6"><section className="rounded-lg border border-teal-800 bg-white p-4 space-y-2"><p><strong>{t('monthsMissed')}:</strong> {summary.missedCount}</p><p><strong>{t('currentGap')}:</strong> {summary.currentGap ? t('gapLength', { start: summary.currentGap.start, count: summary.currentGap.length }) : t('noGap')}</p><p><strong>{t('estimate')}:</strong> ₹{summary.estimatedAmount.toLocaleString(i18n.language === 'kn' ? 'kn-IN' : 'en-IN')}</p><p>{t('unverified')}</p></section><div className="flex flex-wrap gap-3"><button className="button secondary" disabled={busy} onClick={() => void replace(true)}>{t('loadSample')}</button><button className="button secondary" disabled={busy} onClick={() => void replace(false)}>{t('clear')}</button></div><div className="space-y-3">{[...months].reverse().map(month => {
    const entry = entries.find(item => item.month === month); const status = entry?.status ?? 'unknown';
    return <section key={month} className="rounded-lg border border-slate-400 bg-white p-4"><h2 className="text-lg font-bold">{month} {entry?.sample && <span className="text-sm">— {t('sampleLabel')}</span>}</h2><p className="my-2">{t('statusLabel')}: <strong>{t(status)}</strong></p><div className="flex flex-wrap gap-2" role="group" aria-label={`${month}: ${t('statusLabel')}`}>{statuses.map(value => <button key={value} disabled={busy} aria-pressed={status === value} onClick={() => void update(month, value)} className={'min-h-12 rounded border-2 px-3 font-semibold ' + (status === value ? 'border-teal-900 bg-teal-100' : 'border-slate-400 bg-white')}>{t(value)}</button>)}</div></section>;
  })}</div></div>;
}
