import { configuration } from './sharing';
import type { AreaSignal } from '../engine/triage';

export type AreaCheckResult = { signal: AreaSignal } | { reason: 'no_match' | 'offline' | 'unconfigured' | 'error' };
export async function checkArea(pin:string, sample:boolean, gap:{start:string;length:number}|null, options:{url?:string;key?:string;online?:boolean;fetcher?:typeof fetch} = {}):Promise<AreaCheckResult> {
 const config=configuration(options.url ?? import.meta.env.VITE_SUPABASE_URL, options.key ?? import.meta.env.VITE_SUPABASE_ANON_KEY);
 if (!config) return {reason:'unconfigured'};
 if (!(options.online ?? navigator.onLine)) return {reason:'offline'};
 if (!/^\d{6}$/.test(pin) || !gap) return {reason:'no_match'};
 try {
  const query=new URLSearchParams({scheme_id:'eq.gruha',area_code:`eq.${pin}`,is_sample:`eq.${sample}`});
  const response=await (options.fetcher ?? fetch)(`${config.url}/rest/v1/area_gap_signals?${query}`,{headers:{apikey:config.key,Authorization:`Bearer ${config.key}`},credentials:'omit',referrerPolicy:'no-referrer'});
  if (!response.ok) return {reason:'error'};
  const rows:unknown=await response.json(); if (!Array.isArray(rows)) return {reason:'error'};
  const row=rows.find(r=>r && r.scheme_id==='gruha' && r.area_code===pin && r.is_sample===sample && r.gap_start===gap.start && r.gap_len===gap.length && Number.isSafeInteger(r.n) && Number.isSafeInteger(r.total) && r.n>=5 && r.n<=r.total && r.n/r.total>=0.5);
  return row ? {signal:{start:row.gap_start,length:row.gap_len,n:row.n,total:row.total}} : {reason:'no_match'};
 } catch { return {reason:'error'}; }
}
