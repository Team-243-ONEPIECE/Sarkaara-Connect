import { expect, it } from 'vitest';
import { validateDocuments } from './documentValidation';
import type { DocumentRecord } from '../db';
const record = (name:string,address:string,dob=''):DocumentRecord => ({schemeId:'gruha',documents:{aadhaar:{name,address,dob}},answers:{active:'unsure',seeded:'unsure',head:'unsure'},sample:false});
it('accepts a six-digit PIN but rejects long contiguous or separated numbers', () => { expect(validateDocuments(record('Lakshmi','Road 560098')).invalidAddress).toBe(false); for (const address of ['1234567', '1234 5678 9012','1234-5678-9012','१२३४ ५६७८']) expect(validateDocuments(record('Lakshmi',address)).invalidAddress).toBe(true); });
it('rejects digits in names and invalid dates', () => { expect(validateDocuments(record('Ravi 2','', '31/02/2000'))).toMatchObject({invalidName:true,invalidDate:true}); });
