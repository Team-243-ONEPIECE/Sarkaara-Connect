import { useEffect,useState } from 'react';
import { useTranslation } from 'react-i18next';
import rule from '../../rules/gruha_lakshmi.json';
import { db,type FollowUp as FollowUpRecord } from '../db';
export function FollowUp({scheme,onError}:{scheme:string;onError:()=>void}) {
 const {t}=useTranslation(); const [value,setValue]=useState<FollowUpRecord>({schemeId:scheme,outcome:'',wrongRule:''}); const [saved,setSaved]=useState(false); const [ready,setReady]=useState(false); const [busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;setReady(false);db.followups.get(scheme).then(record=>{if(active)setValue(record ?? {schemeId:scheme,outcome:'',wrongRule:''});}).catch(onError).finally(()=>{if(active)setReady(true);});return ()=>{active=false;};},[scheme,onError]);
 async function save(){setBusy(true);try{await db.followups.put(value);setSaved(true);}catch{onError();}finally{setBusy(false);}}
 if(!ready)return <p>{t('loading')}</p>;
 return <section className="screen-only space-y-4 rounded border border-slate-400 bg-white p-4"><h2 className="text-xl font-bold">{t('followUp')}</h2><p>{t('followupPrivacy')}</p><fieldset><legend className="font-bold">{t('didFixWork')}</legend><div className="flex flex-wrap gap-4">{(['yes','no','not_yet'] as const).map(answer=><label key={answer} className="flex min-h-12 items-center gap-2"><input type="radio" name="outcome" checked={value.outcome===answer} onChange={()=>{setSaved(false);setValue({...value,outcome:answer});}}/>{t(answer==='not_yet'?'notYet':answer)}</label>)}</div></fieldset><label className="block font-bold">{t('reportWrongRule')}<select className="mt-1 block min-h-12 w-full rounded border border-slate-500 bg-white p-2 font-normal" value={value.wrongRule} onChange={e=>{setSaved(false);setValue({...value,wrongRule:e.target.value});}}><option value="">{t('noRule')}</option>{rule.checks.map(check=><option key={check.id} value={check.id}>{t(`rule_${check.id}`)}</option>)}</select></label><button className="button" disabled={busy} onClick={()=>void save()}>{t('saveFollowup')}</button>{saved && <p role="status">{t('followupSaved')}</p>}</section>;
}
