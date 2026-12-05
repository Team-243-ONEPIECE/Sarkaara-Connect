import {expect,it} from 'vitest';
import {buildScholarshipLetter} from './scholarshipLetter';
import {makeScholarshipPersona} from './scholarshipPersonas';
it('creates scholarship requests in both languages without statistics, numbers or amounts',()=>{const p=makeScholarshipPersona('priya');const en=buildScholarshipLetter(p.record,'en'), kn=buildScholarshipLetter(p.record,'kn');expect(en).toContain('The status I selected is: Pending at institute');expect(kn).toContain('ನಾನು ಆಯ್ಕೆ ಮಾಡಿದ ಸ್ಥಿತಿ:');for(const letter of [en,kn]){expect(letter).toContain('SAMPLE');expect(letter).toContain('UNVERIFIED');expect(letter).not.toContain('15 of 20');expect(letter).not.toContain('₹');expect(letter).not.toContain('native-speaker');}});
it('uses not sure when no stage was saved',()=>expect(buildScholarshipLetter(undefined,'en')).toContain('The status I selected is: Not sure'));
