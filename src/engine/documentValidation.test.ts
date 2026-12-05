import { expect, it } from 'vitest';
import { validateDocuments } from './documentValidation';
import type { DocumentRecord } from '../db';
const record = (name:string,address:string,dob=''):DocumentRecord => ({schemeId:'gruha',documents:{aadhaar:{name,address,dob}},answers:{active:'unsure',seeded:'unsure',head:'unsure'},sample:false});
it('accepts a six-digit PIN but rejects long contiguous or separated numbers', () => { expect(validateDocuments(record('Lakshmi','Road 560098')).invalidAddress).toBe(false); for (const address of ['1234567', '1234 5678 9012','1234-5678-9012','१२३४ ५६७८']) expect(validateDocuments(record('Lakshmi',address)).invalidAddress).toBe(true); });
it('rejects digits in names and invalid dates', () => { expect(validateDocuments(record('Ravi 2','', '31/02/2000'))).toMatchObject({invalidName:true,invalidDate:true}); });
it('allows a short ward or flat number next to a standalone PIN', () => { for (const address of ['Ward 12 560098','Flat 4 - 560098']) expect(validateDocuments(record('Lakshmi',address)).invalidAddress).toBe(false); });
it('blocks grouped personal numbers even with a six-digit group', () => { for (const address of ['1234 5678 9012','98765 43210','123456 789012']) expect(validateDocuments(record('Lakshmi',address)).invalidAddress).toBe(true); });
