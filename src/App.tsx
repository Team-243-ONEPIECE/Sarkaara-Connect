import { useCallback, useEffect, useState } from 'react';
import { liveQuery } from 'dexie';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { db } from './db';
import { readDirty, writeDirty } from './db/unsaved';
import { Layout, steps } from './components/Layout';
import { Home } from './screens/Home';
import { Consent } from './screens/Consent';
import { Dashboard } from './screens/Dashboard';
import { Ledger } from './screens/Ledger';
import { Documents } from './screens/Documents';
import { Result } from './screens/Result';
import { Letter } from './screens/Letter';
import { LandingPage } from './screens/LandingPage';
import { AccessPreview } from './screens/AccessPreview';
import { ClearAll } from './components/ClearAll';

export function App() {
  const { pathname } = useLocation();
  if (pathname === '/' || pathname === '/home') return <LandingPage/>;
  if (pathname === '/login') return <AccessPreview mode="login"/>;
  if (pathname === '/signup') return <AccessPreview mode="signup"/>;
  const appPath = pathname === '/app' ? '/' : pathname.startsWith('/app/') ? pathname.slice(4) : pathname;
  return <LocalApplication pathname={appPath}/>;
}

function LocalApplication({ pathname }: { pathname: string }) {
  const { i18n } = useTranslation();
  const [isSample, setIsSample] = useState(false);
  const [scheme, setScheme] = useState('');
  const [share, setShare] = useState(false);
  const [error, setError] = useState(false);
  const [dirtySchemes, setDirtySchemes] = useState(() => { try { return readDirty(sessionStorage); } catch { return {}; } });
  const documentsDirty = !!dirtySchemes[scheme];
  const setDocumentsDirty = (dirty: boolean) => setDirtySchemes(previous => {
    const next = { ...previous, [scheme]: dirty };
    try { writeDirty(sessionStorage, next); } catch { /* In-memory warning still works. */ }
    return next;
  });
  const appRoute = pathname === '/' ? '/app' : pathname;
  const index = steps.indexOf(appRoute);

  useEffect(() => {
    db.settings.toArray().then(rows => {
      const values = Object.fromEntries(rows.map(row => [row.key, row.value]));
      if (typeof values.scheme === 'string') setScheme(values.scheme);
      if (typeof values.consent === 'boolean') setShare(values.consent);
      if (typeof values.language === 'string') void i18n.changeLanguage(values.language);
    }).catch(() => setError(true));
  }, [i18n]);
  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);
  useEffect(() => {
    setIsSample(false);
    if (!scheme) return;
    const subscription = liveQuery(async () => {
      const [record, entries] = await Promise.all([
        db.documents.get(scheme),
        db.ledger.where('schemeId').equals(scheme).toArray(),
      ]);
      return !!record?.sample || entries.some(entry => entry.sample);
    }).subscribe({ next: setIsSample, error: () => setError(true) });
    return () => subscription.unsubscribe();
  }, [scheme]);

  const setStorageError = useCallback(() => setError(true), []);
  const save = (key: string, value: string | boolean) => { void db.settings.put({ key, value }).catch(() => setError(true)); };
  return <Layout index={index} scheme={scheme} error={error} sample={isSample} saveLanguage={value => save('language', value)}>
    {index === 0 ? <>
      <Home scheme={scheme} onSelect={value => { setScheme(value); save('scheme', value); }} onError={setStorageError}/>
      <ClearAll onError={setStorageError} onCleared={() => {
        setScheme(''); setShare(false); setDirtySchemes({});
        try { writeDirty(sessionStorage, {}); } catch { /* Best effort session marker reset. */ }
        setError(false); void i18n.changeLanguage('en');
      }}/>
    </> : index === 1 ? <Consent share={share} onChange={value => { setShare(value); save('consent', value); }}/>
      : index === 2 ? <Ledger scheme={scheme} onError={setStorageError}/>
        : index === 3 ? <Documents scheme={scheme} onError={setStorageError} dirty={documentsDirty} onDirty={setDocumentsDirty}/>
          : index === 4 ? <Result scheme={scheme} onError={setStorageError} dirty={documentsDirty}/>
            : index === 5 ? <Letter scheme={scheme} onError={setStorageError} dirty={documentsDirty}/>
              : <Dashboard selectedScheme={scheme} consent={share} dirty={documentsDirty} onError={setStorageError}/>}
  </Layout>;
}
