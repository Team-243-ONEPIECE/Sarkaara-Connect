import { expect,it } from 'vitest';
import { makeScholarshipPersona,scholarshipPatternFor } from './scholarshipPersonas';
import { scholarshipTriage } from './scholarship';
it('gives Ravi bank and you without a sample pattern',()=>{const p=makeScholarshipPersona('ravi');expect(scholarshipTriage(p.record).owners).toEqual(['bank','you']);expect(p.pattern).toBeUndefined();});
it('gives Priya institute and a sample-only pattern',()=>{const p=makeScholarshipPersona('priya');expect(scholarshipTriage(p.record).owners).toEqual(['institute']);expect(scholarshipPatternFor(p.record,p.pattern,false)).toMatchObject({n:15,total:20});expect(scholarshipPatternFor(p.record,p.pattern,true)).toBeUndefined();expect(scholarshipPatternFor({...p.record,scholarshipStage:'failed'},p.pattern,false)).toBeUndefined();expect(scholarshipPatternFor({...p.record,sample:false},p.pattern,false)).toBeUndefined();});
