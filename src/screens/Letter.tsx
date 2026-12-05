import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import rule from '../../rules/gruha_lakshmi.json';
import { db,type DocumentRecord,type LedgerEntry } from '../db';
import { buildScholarshipLetter } from '../engine/scholarshipLetter';
import { FollowUp } from '../components/FollowUp';
import { buildLetter,type LetterLanguage } from '../engine/letter';
import { LoadingState } from '../components/LoadingState';
export function Letter({scheme,dirty,onError}:{scheme:string;dirty:boolean;onError:()=>void}) {
 const {t}=useTranslation(); const [language,setLanguage]=useState<LetterLanguage>('en'); const [record,setRecord]=useState<DocumentRecord>(); const [entries,setEntries]=useState<LedgerEntry[]>([]); const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);Promise.all([db.documents.get(scheme),db.ledger.where('schemeId').equals(scheme).toArray()]).then(([doc,rows])=>{if(active){setRecord(doc);setEntries(rows);}}).catch(onError).finally(()=>{if(active)setLoading(false);});return ()=>{active=false;};},[scheme,onError]);
 const letter=loading?null:scheme==='gruha'?buildLetter(entries,record,rule.amount_inr,language):scheme==='scholarship'?buildScholarshipLetter(record,language,entries.some(entry=>entry.sample)):null;
 return <div className="space-y-5"><div className="screen-only space-y-4"><p className="rounded border-2 border-teal-800 bg-teal-50 p-4">{t('letterSafety')}</p>{dirty && <p role="alert" className="rounded bg-amber-100 p-4">{t('unsavedWarning')}</p>}{!scheme?<p>{t('selectSchemeLedger')}</p>:loading?<LoadingState/>:letter?<><label className="flex flex-wrap items-center gap-3 font-bold">{t('letterLanguage')} <select className="min-h-12 rounded border border-slate-500 bg-white p-2" value={language} onChange={e=>setLanguage(e.target.value as LetterLanguage)}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></select></label>{language==='kn' && <p>{t('review')}</p>}<button className="button" onClick={()=>window.print()}>{t('printLetter')}</button></>:<p>{t('noMissedLetter')} <Link className="font-bold underline" to="/ledger">{t('goLedger')}</Link></p>}</div>{letter && <article className="letter-print rounded border border-slate-400 bg-white p-5 sm:p-8" lang={language}><div className="letter-body">{letter}</div></article>}{scheme==='gruha' && !loading && <FollowUp scheme={scheme} onError={onError}/>}</div>;
}
