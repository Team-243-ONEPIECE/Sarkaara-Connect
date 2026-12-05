import { describe, expect, it } from 'vitest';
import { compareAddresses, compareDates, compareNames, normalizeName, parseDate } from './matcher';
describe('name comparison', () => {
 it.each([
 ['Lakshmamma K','K Lakshmamma',['WORD_ORDER']],
 ['K Lakshmi','Kamala Lakshmi',['INITIAL_VS_FULL']],
 ['Lakshmamma','Lakshamma',['SPELLING_VARIANT']],
 ['Lakshmamma K','Lakshmamma',['MISSING_TOKEN']],
 ['Lakshmamma','Savitha',['DIFFERENT_NAME']],
 ['LAKSHMAMMA K.','Lakshmamma K',['FORMAT_ONLY']],
 ['Lakshmamma K','K Lakshmi',['WORD_ORDER','PARTIAL_NAME_DIFFERENCE']],
 ['Ravi','Raju',['DIFFERENT_NAME']],
 ])('%s / %s', (a,b,flags) => expect(compareNames(a,b).flags).toEqual(expect.arrayContaining(flags)));
 it('normalizes honorifics, Unicode, punctuation and spaces', () => expect(normalizeName('  Smt.  CAFE\u0301  ')).toBe('café'));
 it('reports exact and missing values', () => { expect(compareNames('Ravi','Ravi').flags).toEqual(['EXACT']); expect(compareNames('','Ravi').flags).toEqual(['NOT_COMPARED']); });
 it('prefers exact tokens with repeats', () => expect(compareNames('Ravi Ravi K','Ravi K Ravi').flags).toEqual(['WORD_ORDER']));
});
describe('dates and addresses', () => {
 it('detects equivalent date formats', () => expect(compareDates('01/02/2000','2000-02-01').flags).toEqual(['DOB_FORMAT']));
 it('marks possible day/month swaps', () => expect(compareDates('01/02/2000','02/01/2000')).toMatchObject({flags:['DOB_MISMATCH'],severity:'high',possibleSwap:true}));
 it('rejects invalid and impossible dates', () => { expect(parseDate('29/02/2023')).toBeNull(); expect(parseDate('31/04/2024')).toBeNull(); expect(parseDate('29/02/2024')).not.toBeNull(); expect(compareDates('01/01/2000','2024-02-30').flags).toEqual(['INVALID_DATE']); });
 it('flags different PIN codes and address words', () => expect(compareAddresses('Main Road 560098','Other Road 560068')).toMatchObject({flags:['PINCODE_MISMATCH','ADDRESS_PARTIAL'],severity:'high'}));
});
