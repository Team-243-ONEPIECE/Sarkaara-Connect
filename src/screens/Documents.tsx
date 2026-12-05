import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db, type Answer, type DocumentFields, type DocumentKind, type DocumentRecord } from '../db';
import { makePersona, type Persona } from '../engine/personas';
import { invalidateSampleSignal } from '../db/sample';
import { validateDocuments } from '../engine/documentValidation';
const emptyDoc = (): DocumentFields => ({ name:'', dob:'', address:'' });
const blank = (schemeId:string): DocumentRecord => ({ schemeId, documents:{}, answers:{active:'unsure',seeded:'unsure',head:'unsure'}, sample:false });
export function Documents({ scheme, onError, onDirty }: {scheme:string; onError:()=>void; onDirty:(dirty:boolean)=>void}) {
 const { t }=useTranslation();
 const [record,setRecord]=useState<DocumentRecord>(()=>blank(scheme));
 const [loading,setLoading]=useState(true); const [busy,setBusy]=useState(false); const [saved,setSaved]=useState(false); const [attempted,setAttempted]=useState(false); const [confirm,setConfirm]=useState<Persona|'clear'|null>(null);
 useEffect(()=>{ let active=true; setLoading(true); setSaved(false); setAttempted(false); setConfirm(null); db.documents.get(scheme).then(value=>{ if(active) setRecord(value ?? blank(scheme)); }).catch(onError).finally(()=>{ if(active) setLoading(false); }); return ()=>{active=false;}; },[scheme,onError]);
 const types:DocumentKind[]=scheme==='gruha'?['aadhaar','ration','passbook','portal']:['aadhaar','passbook','portal'];
 function change(kind:DocumentKind, field:keyof DocumentFields, value:string) { setSaved(false); onDirty(true); void invalidateSampleSignal().catch(onError); setRecord(previous=>({...previous,documents:{...previous.documents,[kind]:{...(previous.documents[kind] ?? emptyDoc()),[field]:value}}})); }
 async function save() { setAttempted(true); const errors=validateDocuments(record); if(Object.values(errors).some(Boolean)) return; setBusy(true); try { await db.documents.put(record); onDirty(false); setSaved(true); } catch { onError(); } finally { setBusy(false); } }
 async function replace(action:Persona|'clear') { setBusy(true); try {
  await invalidateSampleSignal();
  await db.transaction('rw',db.documents,db.ledger,db.settings,async()=>{
   if(action==='clear') { await db.documents.delete(scheme); }
   else { const persona=makePersona(action); await db.documents.put(persona.record); await db.ledger.where('schemeId').equals(scheme).delete(); if(persona.entries.length) await db.ledger.bulkAdd(persona.entries); if(persona.signal) await db.settings.put({key:'sampleAreaSignal',value:JSON.stringify(persona.signal)}); }
  });
  setRecord(action==='clear'?blank(scheme):makePersona(action).record); onDirty(false); setAttempted(false); setSaved(true); setConfirm(null);
 } catch {onError();} finally {setBusy(false);} }
 if(!scheme) return <p>{t('selectSchemeLedger')}</p>;
 if(loading) return <p>{t('loading')}</p>;
 const errors=validateDocuments(record);
 return <div className="space-y-6"><p>{t('documentIntro')}</p><p>{t('privacyValidation')}</p>{record.sample && <p className="rounded bg-amber-100 p-3 font-bold">{t('samplePersona')}</p>}<div className="flex flex-wrap gap-3">{scheme==='gruha' && (['lakshmamma','sunita','meena'] as Persona[]).map(persona=><button key={persona} className="button secondary" disabled={busy} onClick={()=>setConfirm(persona)}>{t(`persona_${persona}`)}</button>)}<button className="button secondary" disabled={busy} onClick={()=>setConfirm('clear')}>{t('clear')}</button></div>{confirm && <div role="alert" className="rounded border-2 border-amber-800 bg-amber-50 p-4"><p>{t(confirm!=='clear'?'confirmPersona':'confirmDocumentsClear')}</p><div className="mt-3 flex gap-3"><button className="button" disabled={busy} onClick={()=>void replace(confirm)}>{t('confirmAction')}</button><button className="button secondary" onClick={()=>setConfirm(null)}>{t('cancelAction')}</button></div></div>}{types.map(kind=><fieldset key={kind} className="space-y-4 rounded-lg border border-slate-400 bg-white p-4"><legend className="px-1 text-xl font-bold">{t(kind)}</legend>{(['name','dob','address'] as const).map(field=><label className="block font-semibold" key={field}>{t(field==='name'?'nameField':field==='dob'?'dobField':'addressField')}<input className="mt-1 block min-h-12 w-full rounded border border-slate-500 px-3 font-normal" type="text" autoComplete="off" value={record.documents[kind]?.[field] ?? ''} onChange={e=>change(kind,field,e.target.value)}/></label>)}</fieldset>)}{(['active','seeded',...(scheme==='gruha'?['head' as const]:[])] as ('active'|'seeded'|'head')[]).map(question=><fieldset key={question} className="rounded border border-slate-400 bg-white p-4"><legend className="px-1 font-bold">{t(question==='active'?'activeQuestion':question==='seeded'?'seededQuestion':'headQuestion')}</legend><div className="flex flex-wrap gap-4">{(['yes','no','unsure'] as Answer[]).map(answer=><label key={answer} className="flex min-h-12 items-center gap-2"><input type="radio" name={question} value={answer} checked={record.answers[question]===answer} onChange={()=>{setSaved(false);onDirty(true);void invalidateSampleSignal().catch(onError);setRecord(previous=>({...previous,answers:{...previous.answers,[question]:answer}}));}} />{t(answer)}</label>)}</div></fieldset>)}{attempted && Object.values(errors).some(Boolean) && <div role="alert" className="rounded bg-red-100 p-4 text-red-950">{errors.invalidName && <p>{t('invalidName')}</p>}{errors.invalidAddress && <p>{t('invalidAddress')}</p>}{errors.invalidDate && <p>{t('invalidDate')}</p>}</div>}<button className="button" disabled={busy} onClick={()=>void save()}>{t('saveDocuments')}</button>{saved && <p role="status">{t('savedDocuments')}</p>}</div>;
}
