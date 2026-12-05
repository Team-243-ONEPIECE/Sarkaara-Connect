import type { DocumentRecord } from '../db';
export type ScholarshipPersona='ravi'|'priya';
export type ScholarshipPattern={n:number;total:number;stage:'pending_institute'};
export function makeScholarshipPersona(persona:ScholarshipPersona):{record:DocumentRecord;pattern?:ScholarshipPattern} {
 const name=persona==='ravi'?'Ravi':'Priya'; const field={name,dob:'',address:''};
 const record:DocumentRecord={schemeId:'scholarship',scholarshipStage:persona==='ravi'?'success_no_credit':'pending_institute',documents:{aadhaar:{...field},passbook:{...field}},answers:{active:'unsure',seeded:persona==='ravi'?'no':'unsure',head:'unsure'},sample:true};
 return {record,...(persona==='priya'?{pattern:{n:15,total:20,stage:'pending_institute' as const}}:{})};
}
export function scholarshipPatternFor(record:DocumentRecord|undefined,pattern:ScholarshipPattern|undefined,dirty:boolean):ScholarshipPattern|undefined {
 return !dirty && record?.schemeId==='scholarship' && record.sample && record.scholarshipStage===pattern?.stage ? pattern : undefined;
}
