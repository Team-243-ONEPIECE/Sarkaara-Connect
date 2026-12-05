import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '@fontsource/noto-sans-kannada';
import './i18n';
import './style.css';
import { db } from './db';

const steps = ['/', '/consent', '/ledger', '/documents', '/result', '/letter'];
const names = ['home', 'consent', 'ledger', 'documents', 'result', 'letter'];
function App() {
 const { t, i18n } = useTranslation(); const { pathname } = useLocation();
 const [scheme, setScheme] = useState(''); const [share, setShare] = useState(false); const [error, setError] = useState(false);
 const index = steps.indexOf(pathname);
 useEffect(() => { db.settings.toArray().then(rows => { const values = Object.fromEntries(rows.map(x => [x.key, x.value])); if (typeof values.scheme === 'string') setScheme(values.scheme); if (typeof values.consent === 'boolean') setShare(values.consent); if (typeof values.language === 'string') void i18n.changeLanguage(values.language); }).catch(() => setError(true)); }, [i18n]);
 useEffect(() => { document.documentElement.lang = i18n.language; }, [i18n.language]);
 const save = (key: string, value: string | boolean) => { void db.settings.put({ key, value }).catch(() => setError(true)); };
 return <div className="min-h-screen"><header className="bg-teal-950 text-white"><div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 p-4"><Link className="text-xl font-bold" to="/">{t('app')}</Link><label className="flex items-center gap-2">{t('language')} <select className="rounded p-2 text-black" value={i18n.language} onChange={e => { void i18n.changeLanguage(e.target.value); save('language', e.target.value); }}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></select></label></div></header><main className="mx-auto max-w-3xl p-4 sm:p-8">{i18n.language === 'kn' && <p className="mb-4 text-sm">{t('review')}</p>}{error && <p role="alert" className="mb-4 rounded bg-red-100 p-4 text-red-950">{t('storageError')}</p>}<h1 className="mb-6 text-3xl font-bold">{t(index >= 0 ? names[index] : 'dashboard')}</h1>{index === 0 ? <><h2 className="mb-4 text-xl">{t('choose')}</h2><div className="grid gap-3 sm:grid-cols-2">{['gruha','scholarship'].map(id => <button key={id} aria-pressed={scheme === id} onClick={() => { setScheme(id); save('scheme', id); }} className={'min-h-24 rounded-lg border-2 p-5 text-left text-lg font-bold ' + (scheme === id ? 'border-teal-800 bg-teal-100' : 'border-slate-400 bg-white')}>{t(id)} {scheme === id && <span className="block text-sm">✓ {t('selected')}</span>}</button>)}</div></> : index === 1 ? <div className="space-y-5"><p>{t('privacy')}</p><label className="flex min-h-12 items-start gap-3"><input className="mt-1 h-5 w-5" type="checkbox" checked={share} onChange={e => { setShare(e.target.checked); save('consent', e.target.checked); }} />{t('share')}</label><p>{t('shareNote')}</p></div> : <p>{t(index === -1 ? 'dashboardNote' : 'placeholder')}</p>}<nav className="mt-10 flex flex-wrap gap-3" aria-label="Navigation">{index > 0 && <Link className="button secondary" to={steps[index-1]}>{t('back')}</Link>}{index >= 0 && index < steps.length-1 && (index !== 0 || scheme ? <Link className="button" to={steps[index+1]}>{t('next')}</Link> : <p>{t('selectFirst')}</p>)}{index === -1 && <Link className="button secondary" to="/">{t('home')}</Link>}</nav><div className="mt-10"><Link className="underline" to="/dashboard">{t('dashboard')}</Link></div></main></div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><BrowserRouter><App /></BrowserRouter></React.StrictMode>);
