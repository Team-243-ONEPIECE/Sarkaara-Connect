import type {DocumentRecord,FollowUp,LedgerEntry} from '../db';
import {summarizeLedger,lastTwelveMonths} from '../engine/ledger';
import {triage} from '../engine/triage';
import {scholarshipTriage} from '../engine/scholarship';
import rule from '../../rules/gruha_lakshmi.json';
import scholarshipRules from '../../rules/scholarship.json';
export const issues=['name_mismatch','dob_mismatch','pin_mismatch','not_head','account_inactive','not_seeded'] as const;
export type Payload={scheme_id:'gruha'|'scholarship';area_code:string;owner:'you'|'bank'|'institute'|'system'|'unknown'|'none';outcome:'yes'|'no'|'not_yet'|'unknown';issue_types:string[];gap_start:string|null;gap_len:number|null;stage:string|null};
export function configuration(url:string|undefined,key:string|undefined):{url:string;key:string}|null {
 if(!url || !key)return null;
 try {const parsed=new URL(url);if(parsed.username || parsed.password || (parsed.protocol!=='https:' && !(parsed.protocol==='http:' && ['localhost','127.0.0.1'].includes(parsed.hostname))) || parsed.search || parsed.hash)return null;
 let allowed=key.startsWith('sb_publishable_'); if(!allowed){try {const payload=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));allowed=payload.role==='anon';}catch{return null;}} if(!allowed)return null;
 return {url:parsed.href.replace(/\/$/,''),key};}catch{return null;}
}
export function buildPayload(input:{scheme:string;pin:string;consent:boolean;dirty:boolean;record?:DocumentRecord;entries:LedgerEntry[];followup?:FollowUp}):Payload|null {
 const {scheme,pin,consent,dirty,record,entries,followup}=input;
 if(!consent || dirty || (record && record.schemeId!==scheme) || !/^\d{6}$/.test(pin) || (scheme!=='gruha' && scheme!=='scholarship') || record?.sample || entries.some(row=>row.sample))return null;
 if(!record && entries.length===0 && !followup)return null;
 const summary=summarizeLedger(lastTwelveMonths(),entries,rule.amount_inr);
 const result=scheme==='gruha'?triage(rule,record,{...summary,hasEntries:entries.length>0}):scholarshipTriage(record);
 const primary=result.owners[0];
 if(!['you','bank','institute','system','unknown','none'].includes(primary))return null;
 const findings=scheme==='gruha' && 'reasons' in result?result.reasons:[];
 const issueTypes=issues.filter(issue=>findings.includes(issue) || (issue==='not_seeded' && record?.answers.seeded==='no') || (issue==='account_inactive' && record?.answers.active==='no'));
 const outcome=followup?.sample===false && followup.outcome && ['yes','no','not_yet'].includes(followup.outcome)?followup.outcome:'unknown';
 return {scheme_id:scheme,area_code:pin,owner:primary as Payload['owner'],outcome:outcome as Payload['outcome'],issue_types:issueTypes,gap_start:scheme==='gruha'?summary.currentGap?.start??null:null,gap_len:scheme==='gruha'?summary.currentGap?.length??null:null,stage:scheme==='scholarship' && scholarshipRules.stages.some(item=>item.id===record?.scholarshipStage)?record!.scholarshipStage!:scheme==='scholarship'?'not_sure':null};
}
export async function sendPayload(config:{url:string;key:string}|null,input:Parameters<typeof buildPayload>[0],fetcher:typeof fetch=fetch):Promise<boolean> {
 const payload=buildPayload(input);if(!config || !payload)return false;
 const response=await fetcher(`${config.url}/rest/v1/events`,{method:'POST',headers:{apikey:config.key,Authorization:`Bearer ${config.key}`,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer'});
 return response.ok;
}
