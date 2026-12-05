import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '../db';
import { invalidateSampleSignal } from '../db/sample';
export function ClearAll({onCleared,onError}:{onCleared:()=>void;onError:()=>void}) {
 const {t}=useTranslation(); const [confirm,setConfirm]=useState(false); const [busy,setBusy]=useState(false); const [done,setDone]=useState(false);
 async function clear(){setBusy(true);try{await invalidateSampleSignal();await db.transaction('rw',db.settings,db.ledger,db.documents,db.followups,async()=>{await Promise.all([db.settings.clear(),db.ledger.clear(),db.documents.clear(),db.followups.clear()]);});onCleared();setConfirm(false);setDone(true);}catch{onError();}finally{setBusy(false);}}
 return <section className="mt-10 space-y-3 border-t border-slate-400 pt-5"><button className="button secondary" disabled={busy} onClick={()=>{setDone(false);setConfirm(true);}}>{t('clearAllData')}</button>{confirm && <div role="alert" className="rounded border-2 border-amber-800 bg-amber-50 p-4"><p>{t('confirmClearAll')}</p><div className="mt-3 flex flex-wrap gap-3"><button className="button" disabled={busy} onClick={()=>void clear()}>{t('confirmAction')}</button><button className="button secondary" disabled={busy} onClick={()=>setConfirm(false)}>{t('cancelAction')}</button></div></div>}{done && <p role="status">{t('allDataCleared')}</p>}</section>;
}
