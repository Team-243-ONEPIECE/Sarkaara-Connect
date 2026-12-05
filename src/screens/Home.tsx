import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { db, type LedgerEntry } from '../db';
import { lastTwelveMonths } from '../engine/ledger';

export function Home({ scheme, onSelect, onError }: { scheme: string; onSelect: (id: string) => void; onError: () => void }) {
  const { t, i18n } = useTranslation();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  useEffect(() => {
    let active = true;
    if (!scheme) { setEntries([]); return; }
    db.ledger.where('schemeId').equals(scheme).toArray().then(rows => { if (active) setEntries(rows); }).catch(() => { if (active) { setEntries([]); onError(); } });
    return () => { active = false; };
  }, [scheme, onError]);
  const months = lastTwelveMonths();
  const monthSet = new Set(months);
  const recentEntries = entries.filter(entry => monthSet.has(entry.month)).sort((a, b) => b.month.localeCompare(a.month));
  const statusByMonth = new Map(recentEntries.map(entry => [entry.month, entry.status]));
  const received = months.filter(month => statusByMonth.get(month) === 'received').length;
  const missed = months.filter(month => statusByMonth.get(month) === 'not_received').length;
  const unknown = months.filter(month => !statusByMonth.has(month) || statusByMonth.get(month) === 'unknown').length;
  const hasSample = recentEntries.some(entry => entry.sample);
  return <div className="home-screen">
    <section className="welcome-panel">
      <div><span className="welcome-kicker">{t('app')}</span><h2>{t('welcomeTitle')}</h2><p>{t('welcomeIntro')}</p></div>
      <div className="welcome-ornament" aria-hidden="true"><span/><span/><span/></div>
    </section>
    <section className="scheme-section">
      <div className="section-heading"><div><span className="eyebrow">{t('overviewTitle')}</span><h2>{t('choose')}</h2></div></div>
      <div className="scheme-grid">{['gruha', 'scholarship'].map((id, index) => <button key={id} aria-pressed={scheme === id} onClick={() => onSelect(id)} className={`scheme-card ${scheme === id ? 'selected' : ''}`}>
        <span className={`scheme-icon scheme-icon-${index}`} aria-hidden="true">{index === 0 ? '₹' : '✦'}</span><span className="scheme-card-copy"><strong>{t(id)}</strong><small>{id === 'gruha' ? t('overviewPayments') : t('scholarshipStatus')}</small></span><span className="scheme-arrow" aria-hidden="true">{scheme === id ? '✓' : '→'}</span>
      </button>)}</div>
    </section>
    {!scheme ? <section className="empty-overview"><span className="empty-mark" aria-hidden="true">↗</span><p>{t('overviewEmpty')}</p></section> : <section className="overview-panel">
      <div className="section-heading"><div><span className="eyebrow">{t(scheme)}</span><h2>{t(scheme === 'gruha' ? 'overviewPayments' : 'scholarshipStatus')}</h2></div>{hasSample && <span className="sample-chip">SAMPLE</span>}</div>
      {hasSample && <p className="sample-note">{t('overviewSample')}</p>}
      {scheme === 'gruha' ? recentEntries.length ? <div className="overview-stats">
        <div className="overview-stat"><span className="stat-indicator stat-green"/><strong>{received}</strong><small>{t('overviewReceived')}</small></div>
        <div className="overview-stat"><span className="stat-indicator stat-amber"/><strong>{missed}</strong><small>{t('overviewMissed')}</small></div>
        <div className="overview-stat"><span className="stat-indicator stat-slate"/><strong>{unknown}</strong><small>{t('overviewUnknown')}</small></div>
      </div> : <p className="muted-copy">{t('overviewNoPayments')}</p> : <p className="muted-copy">{t('overviewScholarship')}</p>}
    </section>}
    {scheme === 'gruha' && <div className="home-details"><section className="recent-panel"><div className="section-heading"><div><span className="eyebrow">{t('overviewPayments')}</span><h2>{t('recentActivity')}</h2></div><Link to="/ledger" className="panel-link">{t('goLedger')} <span aria-hidden="true">↗</span></Link></div>{recentEntries.length ? <ul className="activity-list">{recentEntries.slice(0, 4).map(entry => <li key={entry.month}><span className={`activity-dot ${entry.status === 'received' ? 'received' : entry.status === 'not_received' ? 'missed' : ''}`}/><strong>{new Date(`${entry.month}-01T00:00:00`).toLocaleDateString(i18n.language === 'kn' ? 'kn-IN' : 'en-IN', { month: 'long', year: 'numeric' })}</strong><span className="activity-status">{t(entry.status)}</span>{entry.sample && <small className="sample-chip">SAMPLE</small>}</li>)}</ul> : <p className="muted-copy">{t('overviewNoActivity')}</p>}</section><section className="pending-panel"><span className="eyebrow">{t('pendingActions')}</span><strong className="pending-count">{unknown}</strong><p>{t('pendingReview')}</p><Link className="button secondary" to="/ledger">{t('quickLedger')} <span aria-hidden="true">→</span></Link></section></div>}
    <section className="quick-section"><div className="section-heading"><div><span className="eyebrow">{t('quickActions')}</span><h2>{t('quickActions')}</h2></div></div><div className="quick-grid">
      <Link to="/ledger" className="quick-link"><span className="quick-number">01</span><strong>{t('quickLedger')}</strong><span aria-hidden="true">↗</span></Link>
      <Link to="/documents" className="quick-link"><span className="quick-number">02</span><strong>{t('quickDocuments')}</strong><span aria-hidden="true">↗</span></Link>
      <Link to="/result" className="quick-link"><span className="quick-number">03</span><strong>{t('quickResult')}</strong><span aria-hidden="true">↗</span></Link>
      <Link to="/letter" className="quick-link"><span className="quick-number">04</span><strong>{t('quickLetter')}</strong><span aria-hidden="true">↗</span></Link>
    </div></section>
  </div>;
}
