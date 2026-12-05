import {useEffect,useRef,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {checkArea} from '../dashboard/areaCheck';
import type {AreaSignal} from '../engine/triage';
export function AreaCheck({gap,sample,onSignal}:{gap:{start:string;length:number}|null;sample:boolean;onSignal:(signal:AreaSignal|undefined)=>void}) {
 const {t}=useTranslation(); const [pin,setPin]=useState(''); const [message,setMessage]=useState(''); const [busy,setBusy]=useState(false); const generation=useRef(0);
 useEffect(()=>()=>{generation.current++;},[]);
 async function check() {const id=++generation.current;setBusy(true);setMessage('');const result=await checkArea(pin,sample,gap);if(id!==generation.current)return;setBusy(false);if('signal' in result){onSignal(result.signal);setMessage('areaMatched');}else{onSignal(undefined);setMessage(`area_${result.reason}`);}}
 return <section className="space-y-3 rounded-lg border border-slate-400 bg-white p-4"><label className="block font-bold">{t('areaPin')}<input className="mt-1 block min-h-12 rounded border border-slate-500 p-2" inputMode="numeric" maxLength={6} value={pin} onChange={e=>{generation.current++;setBusy(false);setPin(e.target.value);setMessage('');onSignal(undefined);}} /></label><button className="min-h-12 rounded bg-teal-800 px-4 font-bold text-white" disabled={busy || !/^\d{6}$/.test(pin)} onClick={check}>{t('areaButton')}</button>{message && <p role="status">{t(message)}</p>}</section>;
}
