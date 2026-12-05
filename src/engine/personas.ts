import type { DocumentRecord, LedgerEntry } from '../db';
import { lastTwelveMonths } from './ledger';
import type { AreaSignal } from './triage';
export type Persona = 'lakshmamma' | 'sunita' | 'meena';
export function makePersona(persona:Persona, now=new Date()): {record:DocumentRecord;entries:LedgerEntry[];signal?:AreaSignal} {
 const name=persona==='lakshmamma'?'Lakshmamma K':persona==='sunita'?'Sunita':'Meena';
 const field=(value:string)=>({name:value,dob:'',address:''});
 const record:DocumentRecord={schemeId:'gruha',documents:{aadhaar:field(name),passbook:field(persona==='lakshmamma'?'K Lakshmi':name)},answers:{active:'unsure',seeded:'unsure',head:persona==='sunita'?'yes':'no'},sample:true};
 const months=lastTwelveMonths(now);
 const entries:LedgerEntry[]=persona==='lakshmamma'?[]:months.map((month,index)=>({schemeId:'gruha',month,status:index>=10?'not_received':'received',sample:true}));
 const signal=persona==='lakshmamma'?undefined:{start:months[10],length:2,n:31,total:40};
 return {record,entries,signal};
}
// A stored signal is usable only while every relevant input is still sample data.
export function sampleSignalFor(record:DocumentRecord | undefined, entries:LedgerEntry[], signal:AreaSignal | undefined, dirty:boolean):AreaSignal | undefined {
 return !dirty && record?.sample && entries.length>0 && entries.every(entry=>entry.sample) ? signal : undefined;
}
