import { expect, it } from 'vitest';
import rule from '../../rules/gruha_lakshmi.json';
import { makePersona } from './personas';
import { lastTwelveMonths,summarizeLedger } from './ledger';
import { triage } from './triage';
import { buildLetter } from './letter';
it('builds SAMPLE Meena triage and requests in both languages from the same records',()=>{
 const now=new Date(2026,0,15); const sample=makePersona('meena',now);
 const summary=summarizeLedger(lastTwelveMonths(now),sample.entries,rule.amount_inr);
 expect(triage(rule,sample.record,{...summary,hasEntries:true},sample.signal).owners).toEqual(['you','system']);
 for(const language of ['en','kn'] as const){ const letter=buildLetter(sample.entries,sample.record,rule.amount_inr,language); expect(letter).toContain('SAMPLE');expect(letter).toContain('Meena');expect(letter).toContain('UNVERIFIED');expect(letter).not.toContain('31 of 40'); }
});
