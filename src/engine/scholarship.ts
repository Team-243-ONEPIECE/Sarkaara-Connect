import type { DocumentRecord, ScholarshipStage } from '../db';
import { compareNames, compareDates, compareAddresses } from './matcher';
import rules from '../../rules/scholarship.json';
export type ScholarshipResult = { stage:ScholarshipStage; owners:string[]; action:string; confidence:'likely'|'cant_tell'; notes:string[]; verification:string };
export function scholarshipTriage(record:DocumentRecord | undefined):ScholarshipResult {
 const stage=rules.stages.find(item=>item.id===record?.scholarshipStage) ?? rules.stages.find(item=>item.id==='not_sure')!;
 const owners=[...stage.owners]; let action=stage.action;
 if(stage.id==='success_no_credit') {
  if(record?.answers.seeded==='no') owners.push('you');
  if(record?.answers.seeded==='yes') action='sch_action_success_seeded';
 }
 const notes:string[]=[]; const ref=record?.documents.aadhaar;
 if(ref) for(const kind of ['passbook','portal'] as const) { const other=record?.documents[kind]; if(!other)continue;
  for(const [field,compare] of [['name',compareNames],['dob',compareDates],['address',compareAddresses]] as const) {
   const comparison=compare(ref[field],other[field]);
   if(comparison.severity!=='info') for(const flag of comparison.flags) {const key=`flag_${flag}`;if(!notes.includes(key))notes.push(key);}
  }
 }
 if(record?.answers.active==='no')notes.push('reason_account_inactive');
 if(record?.answers.seeded==='no')notes.push('reason_not_seeded');
 if(record?.answers.seeded==='unsure' && stage.id==='success_no_credit')notes.push('sch_note_seeded_unsure');
 return {stage:stage.id as ScholarshipStage,owners,action,confidence:stage.id==='not_sure'?'cant_tell':'likely',notes,verification:stage.verification};
}
