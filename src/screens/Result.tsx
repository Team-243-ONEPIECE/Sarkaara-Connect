import { useEffect,useState } from 'react';
import { useTranslation } from 'react-i18next';
import rule from '../../rules/gruha_lakshmi.json';
import { db } from '../db';
import { readSampleSignal } from '../db/sample';
import { lastTwelveMonths,summarizeLedger } from '../engine/ledger';
import { sampleSignalFor } from '../engine/personas';
import { triage,type TriageResult } from '../engine/triage';
import { ScholarshipResult } from './ScholarshipResult';
import { ResultVoice } from '../components/ResultVoice';
import { gruhaVoice } from '../voice/mapping';
import { Differences } from './Differences';
import { AreaCheck } from '../components/AreaCheck';
import type { DocumentRecord } from '../db';
import type { AreaSignal, LedgerSummary } from '../engine/triage';
import { LoadingState } from '../components/LoadingState';
export function Result({scheme,onError,dirty}:{scheme:string;onError:()=>void;dirty:boolean}) {
 const {t}=useTranslation(); const [result,setResult]=useState<TriageResult>(); const [loading,setLoading]=useState(true); const [onlineSignal,setOnlineSignal]=useState<AreaSignal>(); const [data,setData]=useState<{record:DocumentRecord|undefined;summary:LedgerSummary;sample:boolean;local?:AreaSignal}>();
 useEffect(()=>{let active=true;setLoading(true);Promise.all([db.documents.get(scheme),db.ledger.where('schemeId').equals(scheme).toArray(),readSampleSignal()]).then(([record,entries,signal])=>{if(!active)return;const summary=summarizeLedger(lastTwelveMonths(),entries,rule.amount_inr);const local=sampleSignalFor(record,entries,signal,dirty); const info={record,summary:{...summary,hasEntries:entries.length>0},sample:!dirty && !!record?.sample && entries.length>0 && entries.every(entry=>entry.sample),local}; setData(info);setOnlineSignal(undefined);setResult(triage(rule,record,info.summary,local));}).catch(onError).finally(()=>{if(active)setLoading(false);});return ()=>{active=false;};},[scheme,onError,dirty]);
 useEffect(()=>{if(data)setResult(triage(rule,data.record,data.summary,onlineSignal ?? data.local));},[data,onlineSignal]);
 return <div className="space-y-6"><p className="rounded border-2 border-teal-800 bg-teal-50 p-4 font-semibold">{t('guidanceNotice')}</p>{dirty && <p role="alert" className="rounded bg-amber-100 p-4">{t('unsavedWarning')}</p>}{!scheme?<p>{t('selectSchemeLedger')}</p>:scheme==='scholarship'?<ScholarshipResult dirty={dirty} onError={onError}/>:loading?<LoadingState/>:result && <><section className="space-y-4 rounded-lg border border-teal-800 bg-white p-4"><h2 className="text-2xl font-bold">{t(result.headline)}</h2><ResultVoice id={gruhaVoice(result)} resultKey={JSON.stringify(result)}/><p><strong>{t('ownerLabel')}: </strong>{result.owners.map(owner=><span key={owner} className="mr-2 inline-block rounded bg-teal-100 px-3 py-1 font-bold">{t(`owner_${owner}`)}</span>)}</p><p><strong>{t('confidenceLabel')}: </strong>{t(`confidence_${result.confidence}`)}</p>{result.reasons.length>0 && <div><h3 className="font-bold">{t('reasonsLabel')}</h3><ul className="list-disc pl-6">{result.reasons.map(reason=><li key={reason}>{t(onlineSignal && reason === 'reason_shared_gap' ? 'areaMatched' : reason.startsWith("reason_") ? reason : `reason_${reason}`)}</li>)}</ul></div>}{result.area && <p className="font-bold">{onlineSignal ? t('areaCount',result.area) : t('sampleStats',result.area)}{onlineSignal && data?.sample ? ' SAMPLE' : ''}</p>}{onlineSignal && <p>{t('areaNotice')}</p>}<p>{t('rulesUnverified')}</p></section>{result.routes.length>0 && <section className="space-y-3 rounded-lg border border-slate-400 bg-white p-4"><h2 className="text-xl font-bold">{t('routesLabel')}</h2>{result.routes.map(route=><div key={route.translation_key} className="border-t border-slate-300 pt-3"><p>{t(route.translation_key)}</p><p><strong>{t('officeLabel')}: </strong>{t(`office_${route.office}`)}</p><p><strong>{t('carryLabel')}: </strong>{route.documents.map(doc=>t(`doc_${doc}`)).join(', ')}</p><p>UNVERIFIED</p></div>)}</section>}{data && <AreaCheck key={JSON.stringify([scheme,dirty,data.summary,data.sample])} gap={data.summary.currentGap} sample={data.sample} onSignal={setOnlineSignal}/>}<Differences scheme={scheme} onError={onError}/></>}</div>;
}
