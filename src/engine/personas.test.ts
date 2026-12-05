import { describe,expect,it } from 'vitest';
import rule from '../../rules/gruha_lakshmi.json';
import { makePersona, sampleSignalFor } from './personas';
import { lastTwelveMonths,summarizeLedger } from './ledger';
import { triage } from './triage';
const now=new Date(2026,11,5);
describe('sample personas',()=>{
 for(const [persona,owners] of [['lakshmamma',['you']],['sunita',['system']],['meena',['you','system']]] as const) it(persona,()=>{const p=makePersona(persona,now); const summary=summarizeLedger(lastTwelveMonths(now),p.entries,rule.amount_inr); expect(triage(rule,p.record,{...summary,hasEntries:p.entries.length>0},p.signal).owners).toEqual(owners);});
 it('never uses a signal after editing removes it',()=>{const p=makePersona('sunita',now);const summary=summarizeLedger(lastTwelveMonths(now),p.entries,rule.amount_inr); expect(triage(rule,p.record,{...summary,hasEntries:true},undefined)).toMatchObject({owners:['unknown']});});
});
it('discards the signal when sample inputs are edited or replaced',()=>{ const p=makePersona('sunita',now); expect(sampleSignalFor(p.record,p.entries,p.signal,false)).toEqual(p.signal); expect(sampleSignalFor(p.record,p.entries,p.signal,true)).toBeUndefined(); expect(sampleSignalFor({...p.record,sample:false},p.entries,p.signal,false)).toBeUndefined(); expect(sampleSignalFor(p.record,p.entries.map((entry,i)=>i===0?{...entry,sample:false}:entry),p.signal,false)).toBeUndefined(); });
