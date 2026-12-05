import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { db } from './db';
import { readDirty,writeDirty } from './db/unsaved';
import { Layout, steps } from './components/Layout';
import { Home } from './screens/Home';
import { Consent } from './screens/Consent';
import { Dashboard } from './screens/Dashboard';
import { Ledger } from './screens/Ledger';
import { Documents } from './screens/Documents';
import { Result } from './screens/Result';
import { Letter } from './screens/Letter';
import { ClearAll } from './components/ClearAll';
export function App() {
 const { i18n } = useTranslation(); const { pathname } = useLocation();
 const [scheme, setScheme] = useState(''); const [share, setShare] = useState(false); const [error, setError] = useState(false);
 const [dirtySchemes,setDirtySchemes]=useState(()=>{try{return readDirty(sessionStorage);}catch{return {};}});
 const documentsDirty=!!dirtySchemes[scheme];
 const setDocumentsDirty=(dirty:boolean)=>setDirtySchemes(previous=>{const next={...previous,[scheme]:dirty};try{writeDirty(sessionStorage,next);}catch{}return next;});
 const index = steps.indexOf(pathname);
 useEffect(() => { db.settings.toArray().then(rows => { const values = Object.fromEntries(rows.map(x => [x.key, x.value])); if (typeof values.scheme === 'string') setScheme(values.scheme); if (typeof values.consent === 'boolean') setShare(values.consent); if (typeof values.language === 'string') void i18n.changeLanguage(values.language); }).catch(() => setError(true)); }, [i18n]);
 useEffect(() => { document.documentElement.lang = i18n.language; }, [i18n.language]);
 const setStorageError = useCallback(() => setError(true), []);
 const save = (key: string, value: string | boolean) => { void db.settings.put({ key, value }).catch(() => setError(true)); };
 return <Layout index={index} scheme={scheme} error={error} saveLanguage={value => save('language', value)}>{index === 0 ? <><Home scheme={scheme} onSelect={value => { setScheme(value); save('scheme', value); }} /><ClearAll onError={setStorageError} onCleared={() => { setScheme(''); setShare(false); setDirtySchemes({}); try {writeDirty(sessionStorage,{});} catch {} setError(false); void i18n.changeLanguage('en'); }} /></> : index === 1 ? <Consent share={share} onChange={value => { setShare(value); save('consent', value); }} /> : index === 2 ? <Ledger scheme={scheme} onError={setStorageError} /> : index === 3 ? <Documents scheme={scheme} onError={setStorageError} dirty={documentsDirty} onDirty={setDocumentsDirty} /> : index === 4 ? <Result scheme={scheme} onError={setStorageError} dirty={documentsDirty} /> : index === 5 ? <Letter scheme={scheme} onError={setStorageError} dirty={documentsDirty} /> : <Dashboard selectedScheme={scheme} consent={share} dirty={documentsDirty} onError={setStorageError} />}</Layout>;
}
