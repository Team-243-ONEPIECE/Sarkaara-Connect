import { parseDate } from './matcher';
import type { DocumentRecord } from '../db';
export function validateDocuments(record: DocumentRecord): { invalidName: boolean; invalidAddress: boolean; invalidDate: boolean } {
 let invalidName=false, invalidAddress=false, invalidDate=false;
 for (const doc of Object.values(record.documents)) {
  if (!doc) continue;
  if (/\p{Nd}/u.test(doc.name)) invalidName=true;
  // A short house/ward number next to one six-digit PIN is allowed.
  // Multiple substantial groups remain blocked, even if separated by spaces or hyphens.
  const sequences=doc.address.match(/\p{Nd}+(?:[\s\-\u2010-\u2015]+\p{Nd}+)*/gu) ?? [];
  if (sequences.some(sequence => {
   const groups=sequence.match(/\p{Nd}+/gu) ?? [];
   const lengths=groups.map(group => Array.from(group).length);
   const total=lengths.reduce((sum, n) => sum+n, 0);
   return total>6 && !(lengths.filter(n=>n===6).length===1 && lengths.every(n=>n===6 || n<=2));
  })) invalidAddress=true;
  if (doc.dob.trim() && !parseDate(doc.dob)) invalidDate=true;
 }
 return {invalidName,invalidAddress,invalidDate};
}
