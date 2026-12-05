import { describe,it,expect } from 'vitest';
import { compareNames } from './matcher';
import { crossScriptReadings } from './transliterate';
describe('cross-script name matching',()=>{
 it.each([['ಲಕ್ಷ್ಮಮ್ಮ','Lakshmamma'],['ಲಕ್ಷ್ಮಮ್ಮ ಕೆ.','Lakshmamma K'],['ಶ್ರೀಮತಿ ಸವಿತಾ','Savitha'],['ರವಿ','Ravi'],['ಸುನೀತಾ','Sunita'],['ಮೀನಾ','Meena'],['ಮಂಜುಳಾ','Manjula'],['ಗೀತಾ','Geetha']])('%s / %s', (a,b)=>expect(compareNames(a,b).flags).toEqual(['TRANSLITERATED_MATCH']));
 it('does not call unrelated names a match',()=>{expect(compareNames('ಲಕ್ಷ್ಮಮ್ಮ','Savitha').flags).toContain('DIFFERENT_NAME');expect(compareNames('ರವಿ','Raju').flags).not.toContain('TRANSLITERATED_MATCH');});
 it('keeps same-script comparisons direct',()=>{expect(crossScriptReadings('ರವಿ','ರವಿ')).toBeNull();expect(compareNames('ರವಿ','ರವಿ').flags).toEqual(['EXACT']);});
 it('does not collapse doubled consonants',()=>expect(compareNames('ಲಕ್ಷ್ಮಮ್ಮ','Lakshmama').flags).not.toContain('TRANSLITERATED_MATCH'));
 it('handles virama, vowel signs, anusvara and visarga',()=>{expect(compareNames('ಮಂತ್ರ','Mantra').flags).toContain('TRANSLITERATED_MATCH'); expect(compareNames('ರಾಮಃ','Ramah').flags).toContain('TRANSLITERATED_MATCH');});
});
it('does not drop doubled h or other consonants',()=>{expect(compareNames('ರವಿ','Ravvi').flags).not.toContain('TRANSLITERATED_MATCH');expect(compareNames('ಶಿವ','Shhiva').flags).not.toContain('TRANSLITERATED_MATCH');});
