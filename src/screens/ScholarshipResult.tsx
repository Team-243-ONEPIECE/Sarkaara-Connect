import { useEffect,useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db,type DocumentRecord } from '../db';
import { readScholarshipPattern } from '../db/sample';
import { scholarshipPatternFor,type ScholarshipPattern } from '../engine/scholarshipPersonas';
import { scholarshipTriage } from '../engine/scholarship';
import { ResultVoice } from '../components/ResultVoice';
import { scholarshipVoice } from '../voice/mapping';
import { Differences } from './Differences';
import { LoadingState } from '../components/LoadingState';
export function ScholarshipResult({dirty,onError}:{dirty:boolean;onError:()=>void}) {
 const {t}=useTranslation(); const [record,setRecord]=useState<DocumentRecord>(); const [pattern,setPattern]=useState<ScholarshipPattern>(); const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;Promise.all([db.documents.get('scholarship'),readScholarshipPattern()]).then(([doc,data])=>{if(active){setRecord(doc);setPattern(data);}}).catch(onError).finally(()=>{if(active)setLoading(false);});return ()=>{active=false;};},[onError]);
 if(loading)return <LoadingState/>;
 const result=scholarshipTriage(record);const sample=scholarshipPatternFor(record,pattern,dirty);
 return <div className="space-y-6"><section className="space-y-3 rounded border border-teal-800 bg-white p-4"><p>{t('scholarshipBased')}</p><p><strong>{t('scholarshipStatus')}: </strong>{t(`stage_${result.stage}`)}</p><p><strong>{t('ownerLabel')}: </strong>{result.owners.map(owner=><span key={owner} className="mr-2 inline-block rounded bg-teal-100 px-3 py-1 font-bold">{t(`owner_${owner}`)}</span>)}</p><p><strong>{t('confidenceLabel')}: </strong>{t(`confidence_${result.confidence}`)}</p><p><strong>{t('scholarshipAction')}: </strong>{t(result.action)}</p><ResultVoice id={scholarshipVoice(result)} resultKey={JSON.stringify(result)}/>{result.notes.length>0 && <div><h2 className="font-bold">{t('scholarshipNotes')}</h2><ul className="list-disc pl-6">{result.notes.map(note=><li key={note}>{t(note)}</li>)}</ul></div>}{sample && <p className="font-bold">{t('scholarshipPattern',sample)}</p>}<p>{t('scholarshipUnverified')}</p></section><Differences scheme="scholarship" onError={onError}/></div>;
}
