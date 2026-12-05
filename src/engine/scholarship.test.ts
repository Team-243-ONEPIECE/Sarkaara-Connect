import { describe,it,expect } from 'vitest';
import { scholarshipTriage } from './scholarship';
import type {DocumentRecord,ScholarshipStage} from '../db';
const rec=(stage:ScholarshipStage,seeded:'yes'|'no'|'unsure'='unsure'):DocumentRecord=>({schemeId:'scholarship',scholarshipStage:stage,documents:{},answers:{active:'unsure',seeded,head:'unsure'},sample:false});
describe('scholarship stages',()=>{
 it.each([['defective',['you']],['pending_institute',['institute']],['pending_officer',['system']],['success_no_credit',['bank']],['failed',['you','bank']],['beneficiary_type_error',['institute']],['sanctioned_not_initiated',['system']],['not_sure',['unknown']]] as [ScholarshipStage,string[]][])('%s chooses owner', (stage,owners)=>{const result=scholarshipTriage(rec(stage));expect(result.owners).toEqual(owners);expect(result.confidence).toBe(stage==='not_sure'?'cant_tell':'likely');expect(result.verification).toBe('UNVERIFIED');});
 it('adds you only when success is not seeded',()=>{expect(scholarshipTriage(rec('success_no_credit','no')).owners).toEqual(['bank','you']);const yes=scholarshipTriage(rec('success_no_credit','yes'));expect(yes.owners).toEqual(['bank']);expect(yes.action).toBe('sch_action_success_seeded');expect(yes.notes).not.toContain('reason_not_seeded');});
 it('keeps account and document findings secondary',()=>{const r=rec('pending_institute','no');r.answers.active='no';r.documents={aadhaar:{name:'Ravi',dob:'',address:''},passbook:{name:'Savitha',dob:'',address:''}};expect(scholarshipTriage(r)).toMatchObject({owners:['institute'],notes:expect.arrayContaining(['reason_account_inactive','reason_not_seeded','flag_DIFFERENT_NAME'])});});
 it('defaults to not sure',()=>expect(scholarshipTriage(undefined)).toMatchObject({stage:'not_sure',owners:['unknown'],confidence:'cant_tell'}));
});
