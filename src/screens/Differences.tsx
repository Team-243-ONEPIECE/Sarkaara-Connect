import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db, type DocumentFields, type DocumentKind, type DocumentRecord } from '../db';
import { compareNames, compareDates, compareAddresses } from '../engine/matcher';
import { crossScriptReadings } from '../engine/transliterate';
import { diffCharacters, type DiffCharacter } from '../engine/diff';
import { LoadingState } from '../components/LoadingState';
const empty:DocumentFields={name:'',dob:'',address:''};
function Highlight({ parts }: {parts:DiffCharacter[]}) { return <>{parts.map((part,index)=>part.changed?<mark key={index} className="bg-yellow-100 underline decoration-2">{part.value}</mark>:<span key={index}>{part.value}</span>)}</>; }
export function Differences({ scheme, onError }: {scheme:string; onError:()=>void}) {
 const { t }=useTranslation(); const [record,setRecord]=useState<DocumentRecord>(); const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);db.documents.get(scheme).then(value=>{if(active)setRecord(value);}).catch(onError).finally(()=>{if(active)setLoading(false);});return ()=>{active=false;};},[scheme,onError]);
 if(!scheme)return <p>{t('selectSchemeLedger')}</p>; if(loading)return <LoadingState/>;
 const reference=record?.documents.aadhaar ?? empty; const others:DocumentKind[]=scheme==='gruha'?['ration','passbook','portal']:['passbook','portal'];
 return <div className="space-y-6"><h2 className="text-2xl font-bold">{t('differencesTitle')}</h2><p>{t('differencesIntro')}</p>{record?.sample && <p className="rounded bg-amber-100 p-3 font-bold">{t('samplePersona')}</p>}<p>{t('changedText')}</p>{others.map(kind=><section key={kind} className="space-y-4 rounded-lg border border-slate-400 bg-white p-4"><h3 className="text-xl font-bold">{t('comparisonWith',{document:t(kind)})}</h3>{(['name','dob','address'] as const).map(field=>{const left=reference[field],right=(record?.documents[kind] ?? empty)[field];const comparison=field==='name'?compareNames(left,right):field==='dob'?compareDates(left,right):compareAddresses(left,right);const readings=field==='name'?crossScriptReadings(left,right):null;const [a,b]=diffCharacters(readings?.left ?? left,readings?.right ?? right);return <div key={field} className="border-t border-slate-300 pt-3"><h4 className="font-bold">{t(field==='name'?'nameField':field==='dob'?'dobField':'addressField')}</h4><div className="my-2 grid gap-2 sm:grid-cols-2"><p className="break-words"><strong>{t('aadhaar')}: </strong>{left?(readings?left:<Highlight parts={a}/>):t('noValue')}{readings && <span className="block">{t('latinReading')}: <Highlight parts={a}/></span>}</p><p className="break-words"><strong>{t(kind)}: </strong>{right?(readings?right:<Highlight parts={b}/>):t('noValue')}{readings && <span className="block">{t('latinReading')}: <Highlight parts={b}/></span>}</p></div><p>{t('severityLabel')}: {t(`severity_${comparison.severity}`)}</p><ul className="list-disc pl-6">{comparison.flags.map(flag=><li key={flag}>{t(`flag_${flag}`)}</li>)}</ul>{comparison.possibleSwap && <p>{t('possibleSwap')}</p>}</div>;})}</section>)}</div>;
}
