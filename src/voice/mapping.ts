import texts from './texts.json';
import type {TriageResult} from '../engine/triage';
import type {ScholarshipResult} from '../engine/scholarship';
export type VoiceId = keyof typeof texts.en;
export function gruhaVoice(result:Pick<TriageResult,'headline'|'owners'>):VoiceId|null {
 const owners=result.owners;
 if(result.headline==='headline_paperwork') {
  if(owners.length===2 && owners.includes('you') && owners.includes('system'))return 'paperwork_systemic';
  if(owners.length===1 && owners[0]==='you')return 'paperwork';
 }
 if(result.headline==='headline_system' && owners.length===1 && owners[0]==='system')return 'system';
 if(result.headline==='headline_check' && owners.length===1 && owners[0]==='unknown')return 'check';
 if(result.headline==='headline_unknown' && owners.length===1 && owners[0]==='unknown')return 'unknown';
 return null;
}
export function scholarshipVoice(result:Pick<ScholarshipResult,'stage'|'action'>):VoiceId|null {
 if(result.stage==='pending_institute' && result.action==='sch_action_pending_institute')return 'sch_pending_institute';
 if(result.stage==='success_no_credit' && result.action==='sch_action_success_no_credit')return 'sch_success_no_credit';
 return null;
}
