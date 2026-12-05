import { compareNames, compareDates, compareAddresses, type MatchResult } from './matcher';
import type { DocumentFields, DocumentKind, DocumentRecord } from '../db';
export type TriageRule = { verification:string; checks: {id:string; route:{office:string;documents:string[];translation_key:string;verification:string}}[] };
export type AreaSignal = { start:string; length:number; n:number; total:number };
export type LedgerSummary = { currentGap:{start:string;length:number}|null; hasEntries:boolean };
export type TriageResult = { owners:('you'|'system'|'unknown'|'none')[]; headline:string; confidence:'likely'|'probably'|'cant_tell'; reasons:string[]; routes:TriageRule['checks'][number]['route'][]; area?:{n:number;total:number}; verification:string };
const empty:DocumentFields={name:'',dob:'',address:''};
export function triage(rule:TriageRule, record:DocumentRecord | undefined, ledger:LedgerSummary, signal?:AreaSignal):TriageResult {
 const docs=record?.documents ?? {}; const ref=docs.aadhaar ?? empty; const findings=new Set<string>(); let medium=false;
 const compare = (a:string,b:string,fn:(a:string,b:string)=>MatchResult,id:string) => { const r=fn(a,b); if(r.flags.some(flag=>['WORD_ORDER','INITIAL_VS_FULL','SPELLING_VARIANT','ADDRESS_PARTIAL'].includes(flag))) medium=true; if(r.severity==='high' && !r.flags.includes('INVALID_DATE')) findings.add(id); };
 for(const kind of ['ration','passbook','portal'] as DocumentKind[]) { const other=docs[kind] ?? empty; compare(ref.name,other.name,compareNames,'name_mismatch'); compare(ref.dob,other.dob,compareDates,'dob_mismatch'); compare(ref.address,other.address,compareAddresses,'pin_mismatch'); }
 if(record?.answers.active==='no') findings.add('account_inactive');
 if(record?.answers.seeded==='no') findings.add('not_seeded');
 if(record?.answers.head==='no') findings.add('not_head');
 const gap=ledger.currentGap; const strong=!!(gap && signal && signal.total>0 && signal.n>=5 && signal.n<=signal.total && signal.n/signal.total>=0.5 && signal.start===gap.start && signal.length===gap.length);
 const area=strong && signal ? {n:signal.n,total:signal.total} : undefined;
 const routes=rule.checks.filter(check=>findings.has(check.id)).map(check=>check.route);
 const reasons=[...findings];
 const base={reasons,routes,verification:rule.verification,...(area ? {area} : {})};
 if(findings.size) return {...base,owners:strong?['you','system']:['you'],headline:'headline_paperwork',confidence:'likely',reasons:strong?[...reasons,'reason_systemic']:reasons};
 const nameComparison=compareNames(ref.name,(docs.passbook ?? empty).name);
 const compared=nameComparison.flags[0]!=='NOT_COMPARED';
 const confirmSpelling=nameComparison.flags.includes('TRANSLITERATED_MATCH');
 if(gap && strong && compared && !medium && !confirmSpelling) return {...base,owners:['system'],headline:'headline_system',confidence:'probably',reasons:['reason_shared_gap']};
 if(gap && strong) return {...base,owners:['unknown'],headline:'headline_check',confidence:'cant_tell',reasons:[...(compared?[]:['reason_compare_names']),...(medium?['reason_review_medium']:[]),...(confirmSpelling?['reason_confirm_spelling']:[]),'reason_shared_gap']};
 if(gap) return {...base,owners:['unknown'],headline:'headline_unknown',confidence:'cant_tell',reasons:['reason_gap']};
 const entered=ledger.hasEntries || Object.values(docs).some(doc=>doc && Object.values(doc).some(value=>value.trim())) || !!record && Object.values(record.answers).some(value=>value!=='unsure');
 return {...base,owners:['none'],headline:entered?'headline_none':'headline_empty',confidence:'cant_tell',reasons:[]};
}
