import { describe,expect,it } from 'vitest';
import { buildLetter,formatMonth } from './letter';
import type { LedgerEntry,DocumentRecord } from '../db';
const entry=(month:string,status:LedgerEntry['status'],sample=false):LedgerEntry=>({schemeId:'gruha',month,status,sample});
const rec:DocumentRecord={schemeId:'gruha',documents:{aadhaar:{name:'Meena',dob:'',address:'Ward 12 560098'},passbook:{name:'Mina',dob:'',address:''}},answers:{active:'unsure',seeded:'unsure',head:'unsure'},sample:false};
describe('letter builder',()=>{
 it('excludes unknown months and lists received separately',()=>{const result=buildLetter([entry('2025-12','received'),entry('2026-01','not_received'),entry('2026-02','unknown')],rec,2000,'en')!;expect(result).toContain('December 2025');expect(result).toContain('January 2026');expect(result).not.toContain('February 2026');expect(result).toContain('₹2,000');expect(result).toContain('560098');});
 it('does not create a request if none are missed',()=>expect(buildLetter([entry('2026-01','unknown')],rec,2000,'en')).toBeNull());
 it('does not claim documents were compared if none are supplied',()=>{const result=buildLetter([entry('2026-01','not_received')],undefined,2000,'en')!;expect(result).not.toContain('Possible differences');expect(result).toContain('Applicant name: ');});
 it('labels sample data and supports both languages',()=>{for(const lang of ['en','kn'] as const){const result=buildLetter([entry('2026-01','not_received',true)],rec,2000,lang)!;expect(result).toContain('SAMPLE');expect(result).toContain('UNVERIFIED');}});
 it('formats months over the year boundary',()=>{expect(formatMonth('2025-12','en')).toContain('2025');expect(formatMonth('2026-01','en')).toContain('2026');expect(formatMonth('2026-01','kn')).toContain('2026');});
 it('lists actual document differences but not personal contact or statistics',()=>{const result=buildLetter([entry('2026-01','not_received')],rec,2000,'en')!;expect(result).toContain('Possible differences');expect(result).not.toContain('31 of 40');expect(result).toContain('Contact: ______');});
});

it('does not put the Kannada review notice in printable text',()=>{const result=buildLetter([entry('2026-01','not_received',true)],rec,2000,'kn')!;expect(result).not.toContain('ಕನ್ನಡ ಅನುವಾದವನ್ನು ಮಾತೃಭಾಷಿಕರು ಪರಿಶೀಲಿಸಬೇಕಿದೆ');expect(result).toContain('SAMPLE');expect(result).toContain('UNVERIFIED');});
it('includes the cautious cross-script explanation in both languages',()=>{const r={...rec,documents:{aadhaar:{name:'ರವಿ',dob:'',address:''},passbook:{name:'Ravi',dob:'',address:''}}};expect(buildLetter([entry('2026-01','not_received')],r,2000,'en')).toContain('appears to match across scripts; please confirm');expect(buildLetter([entry('2026-01','not_received')],r,2000,'kn')).toContain('ಬೇರೆ ಲಿಪಿಗಳಲ್ಲಿ');});
