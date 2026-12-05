import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const steps = ['/app', '/consent', '/ledger', '/documents', '/result', '/letter'];
export const names = ['home', 'consent', 'ledger', 'documents', 'result', 'letter'];

const destinations = [
  { path: '/app', key: 'overviewNav', icon: 'home' },
  { path: '/ledger', key: 'paymentNav', icon: 'ledger' },
  { path: '/documents', key: 'documentsNav', icon: 'documents' },
  { path: '/result', key: 'resultsNav', icon: 'result' },
  { path: '/letter', key: 'requestNav', icon: 'letter' },
  { path: '/consent', key: 'privacyNav', icon: 'privacy' },
  { path: '/dashboard', key: 'dashboard', icon: 'dashboard' },
];

function Icon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
    ledger: <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/></>,
    documents: <><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v6h5M10 13h6M10 17h6"/></>,
    result: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11l2 2 4-4"/></>,
    letter: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
    privacy: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    dashboard: <><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="nav-icon">{paths[name]}</svg>;
}

export function Layout({ children, index, scheme, error, sample, saveLanguage }: { children: ReactNode; index: number; scheme: string; error: boolean; sample: boolean; saveLanguage: (language: string) => void }) {
  const { t, i18n } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update); window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  useEffect(() => { setMobileOpen(false); }, [index]);
  useEffect(() => {
    if (!mobileOpen) return;
    sidebarRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);
  useEffect(() => { if (!mobileOpen && typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches) menuButtonRef.current?.focus(); }, [mobileOpen]);
  const pageName = index === 0 ? 'overviewNav' : index === 1 ? 'privacyNav' : index === 2 ? 'paymentNav' : index === 3 ? 'documentsNav' : index === 4 ? (scheme === 'scholarship' ? 'scholarshipStatus' : 'resultsNav') : index === 5 ? 'requestNav' : 'dashboard';
  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    {mobileOpen && <button aria-label={i18n.language === 'kn' ? 'ಮುಚ್ಚಿ' : 'Close navigation'} className="mobile-scrim" onClick={() => setMobileOpen(false)} />}
    <aside ref={sidebarRef} className={`app-sidebar ${mobileOpen ? 'mobile-open' : ''}`} role={mobileOpen ? 'dialog' : undefined} aria-modal={mobileOpen || undefined} aria-label={t('navigation')}>
      <div className="brand-row">
        <Link className="brand" to="/" aria-label={t('app')}><span className="brand-mark"><span>S</span></span><span className="brand-copy"><strong>{t('app')}</strong><small>Citizen services</small></span></Link>
        <button className="sidebar-collapse" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(value => !value)}>{collapsed ? '›' : '‹'}</button>
      </div>
      <p className="nav-section-label">{t('workspace')}</p>
      <nav aria-label={t('navigation')} className="sidebar-nav">
        {destinations.map(item => <NavLink key={item.path} to={item.path} end={item.path === '/app'} title={t(item.key)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon name={item.icon}/><span>{item.path === '/result' && scheme === 'scholarship' ? t('scholarshipStatus') : t(item.key)}</span></NavLink>)}
      </nav>
      <div className="sidebar-bottom"><div className="privacy-card"><Icon name="privacy"/><p>{i18n.language === 'kn' ? 'ನಿಮ್ಮ ಮಾಹಿತಿ ಈ ಸಾಧನದಲ್ಲೇ ಉಳಿಯುತ್ತದೆ.' : 'Your details stay on this device.'}</p></div><span className="sidebar-version">Sarkaara Connect · local first</span></div>
    </aside>
    <div className="app-content">
      <header className="topbar screen-only">
        <div className="topbar-title"><button ref={menuButtonRef} className="mobile-menu" aria-label={i18n.language === 'kn' ? 'ನ್ಯಾವಿಗೇಶನ್ ತೆರೆಯಿರಿ' : 'Open navigation'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}>☰</button><div><span className="eyebrow">{i18n.language === 'kn' ? 'ಸರ್ಕಾರಿ ಸೇವೆಗಳ ಸಹಾಯಕ' : 'GOVERNMENT SERVICES ASSISTANT'}</span><h1>{t(pageName)}</h1></div></div>
        <div className="topbar-actions"><span className={`connection-pill ${online ? 'online' : 'offline'}`}><span className="connection-dot"/>{online ? t('onlineStatus') : t('offlineStatus')}</span><label className="language-control"><span>{t('language')}</span><select aria-label={t('language')} value={i18n.language} onChange={e => { void i18n.changeLanguage(e.target.value); saveLanguage(e.target.value); }}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></select></label></div>
      </header>
      <main className={`page-main ${index === 0 ? 'home-main' : ''}`}>
        {sample && <p className="notice notice-warning screen-only" role="status">{t('caseSample')}</p>}
        {i18n.language === 'kn' && <p className="notice notice-info screen-only">{t('review')}</p>}
        {error && <p role="alert" className="notice notice-error screen-only">{t('storageError')}</p>}
        <div className="page-content">{children}</div>
        <nav className="workflow-nav screen-only" aria-label={t('navigation')}>
          {index > 0 && <Link className="button secondary" to={steps[index-1]}>{t('back')}</Link>}
          {index >= 0 && index < steps.length-1 && (index !== 0 || scheme ? <Link className="button" to={steps[index+1]}>{t('next')}</Link> : <p>{t('selectFirst')}</p>)}
          {index === -1 && <Link className="button secondary" to="/app">{t('home')}</Link>}
        </nav>
      </main>
    </div>
  </div>;
}
