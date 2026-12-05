import { parseDate } from './matcher';
import type { DocumentRecord } from '../db';
export function validateDocuments(record: DocumentRecord): { invalidName: boolean; invalidAddress: boolean; invalidDate: boolean } {
 let invalidName=false, invalidAddress=false, invalidDate=false;
 for (const doc of Object.values(record.documents)) {
  if (!doc) continue;
  if (/\p{Nd}/u.test(doc.name)) invalidName=true;
  // Adjacent digits with optional spaces or hyphens form one sequence; only a six-digit PIN is permitted for long sequences.
  const sequences=doc.address.match(/\p{Nd}(?:[\s\-\u2010-\u2015]*\p{Nd})*/gu) ?? [];
  if (sequences.some(sequence => { const length=(sequence.match(/\p{Nd}/gu) ?? []).length; return length > 6; })) invalidAddress=true;
  if (doc.dob.trim() && !parseDate(doc.dob)) invalidDate=true;
 }
 return {invalidName,invalidAddress,invalidDate};
}
