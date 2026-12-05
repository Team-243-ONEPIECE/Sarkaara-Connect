import {describe,expect,it} from 'vitest';
import {gruhaVoice,scholarshipVoice} from './mapping';
import texts from './texts.json';
import i18n from '../i18n';
describe('result voice mapping',()=>{
 it('maps paperwork to the systemic clip only with both owners',()=>{expect(gruhaVoice({headline:'headline_paperwork',owners:['you']})).toBe('paperwork');expect(gruhaVoice({headline:'headline_paperwork',owners:['you','system']})).toBe('paperwork_systemic');expect(gruhaVoice({headline:'headline_paperwork',owners:['system']})).toBeNull();expect(gruhaVoice({headline:'headline_paperwork',owners:['you','unknown']})).toBeNull();});
 it.each([['headline_system','system','system'],['headline_check','unknown','check'],['headline_unknown','unknown','unknown']] as const)('maps %s', (headline,owner,id)=>expect(gruhaVoice({headline,owners:[owner]})).toBe(id));
 it('does not speak other or inconsistent results',()=>{expect(gruhaVoice({headline:'headline_none',owners:['none']})).toBeNull();expect(gruhaVoice({headline:'headline_empty',owners:['none']})).toBeNull();expect(gruhaVoice({headline:'headline_system',owners:['unknown']})).toBeNull();});
 it('only maps the specified scholarship stages and exact actions',()=>{expect(scholarshipVoice({stage:'pending_institute',action:'sch_action_pending_institute'})).toBe('sch_pending_institute');expect(scholarshipVoice({stage:'success_no_credit',action:'sch_action_success_no_credit'})).toBe('sch_success_no_credit');expect(scholarshipVoice({stage:'success_no_credit',action:'sch_action_success_seeded'})).toBeNull();expect(scholarshipVoice({stage:'failed',action:'sch_action_success_no_credit'})).toBeNull();});
 it.each(['en','kn'] as const)('fixed %s scripts match existing translations',lang=>{const t=(key:string)=>i18n.t(key,{lng:lang});expect(texts[lang]).toEqual({paperwork:t('headline_paperwork'),paperwork_systemic:`${t('headline_paperwork')} ${t('reason_systemic')}`,system:t('headline_system'),check:t('headline_check'),unknown:t('headline_unknown'),sch_pending_institute:t('sch_action_pending_institute'),sch_success_no_credit:t('sch_action_success_no_credit')});});
});
