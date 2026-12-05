import {describe,expect,it} from 'vitest';
import i18n from './index';
import {issues} from '../dashboard/sharing';
import rules from '../../rules/scholarship.json';
import {sampleRecords} from '../dashboard/sample';
describe('dashboard translation coverage',()=>{
 const keys=[...issues.map(issue=>`rule_${issue}`),...rules.stages.map(stage=>`stage_${stage.id}`),...['you','bank','institute','system','unknown','none'].map(owner=>`owner_${owner}`),...sampleRecords.flatMap(row=>row.issues.map(issue=>`rule_${issue}`))];
 it.each(['en','kn'])('provides labels for fixed dashboard data in %s',language=>{for(const key of keys)expect(i18n.exists(key,{lng:language})).toBe(true);});
 it('provides Kannada entries for every English translation key',()=>{const en=i18n.getResourceBundle('en','translation'),kn=i18n.getResourceBundle('kn','translation');expect(Object.keys(en).filter(key=>!(key in kn))).toEqual([]);});
});
