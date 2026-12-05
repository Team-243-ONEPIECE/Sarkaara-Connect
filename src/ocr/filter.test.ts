import {describe,expect,it} from 'vitest';
import {detectedDate,filterLines} from './filter';
describe('OCR privacy filter with fictional text',()=>{
 it.each(['Aadhaar 1234 5678 9012','phone 98765-43210','account 123456789','ಸಂಖ್ಯೆ ೧೨೩೪ ೫೬೭೮ ೯೦೧೨','phone ೯೮೭೬೫ ೪೩೨೧೦','123.456.7890'])('discards %s',line=>expect(filterLines(line)).toEqual([]));
 it('keeps names and six-digit PINs',()=>expect(filterLines('SAMPLE Meena\nPIN 560098')).toEqual(['SAMPLE Meena','PIN 560098']));
 it('keeps valid dates and normalizes Kannada digits for editing',()=>{expect(filterLines('DOB ೦೧/೦೨/೨೦೦೦')).toHaveLength(1);expect(detectedDate('DOB ೦೧/೦೨/೨೦೦೦')).toBe('01/02/2000');});
 it('rejects a line with a date and a sensitive sequence',()=>expect(filterLines('01/02/2000 phone 98765 43210')).toEqual([]));
 it('does not exempt invalid or future date-like numbers',()=>expect(filterLines('DOB 33/99/4567')).toEqual([]));
});
it('discards number groups split over lines and keeps unrelated lines',()=>expect(filterLines('SAMPLE Meena\n೧೨೩೪\n೫೬೭೮\n೯೦೧೨\nSAMPLE Bengaluru')).toEqual(['SAMPLE Meena','SAMPLE Bengaluru']));
