import type { DocumentKind, DocumentRecord, LedgerEntry } from '../db';
import { compareNames, compareDates, compareAddresses, type Flag } from './matcher';
export type LetterLanguage = 'en' | 'kn';
const text = {
 en:{ sample:'SAMPLE — made-up data', to:'To: The Officer-in-Charge', office:'Office / Department: ______________________________', subject:'Subject: Request for a written reason for non-receipt of payment', applicant:'Applicant name', pin:'PIN', greeting:'Dear Sir/Madam,', statement:'My record shows I have not received the payment for the following months:', received:'Months marked received', missed:'Months marked not received', none:'None recorded', count:'Months marked not received', amount:'Approximate amount (based on an UNVERIFIED monthly amount)', differences:'Possible differences between documents (not a confirmed cause):', request:'Please provide the reason in writing, any action I must take, and the expected payment date.', closing:'Thank you.', reference:'Reference number: ______________________________', date:'Date: ______________________________', signature:'Signature: ______________________________', contact:'Contact: ______________________________', aadhaar:'Aadhaar',ration:'Ration card',passbook:'Bank passbook',portal:'Portal entry',name:'Name',dob:'Date of birth',address:'Address', note:'Kannada translation needs native-speaker review.' },
 kn:{ sample:'ಮಾದರಿ (SAMPLE) — ಕಾಲ್ಪನಿಕ ಮಾಹಿತಿ', to:'ಗೆ: ಉಸ್ತುವಾರಿ ಅಧಿಕಾರಿಯವರಿಗೆ', office:'ಕಚೇರಿ / ಇಲಾಖೆ: ______________________________', subject:'ವಿಷಯ: ಪಾವತಿ ಸ್ವೀಕರಿಸದಿರುವ ಕಾರಣವನ್ನು ಬರವಣಿಗೆಯಲ್ಲಿ ನೀಡಲು ವಿನಂತಿ', applicant:'ಅರ್ಜಿದಾರರ ಹೆಸರು', pin:'ಪಿನ್', greeting:'ಮಾನ್ಯರೇ,', statement:'ನನ್ನ ದಾಖಲೆಯ ಪ್ರಕಾರ ಈ ಕೆಳಗಿನ ತಿಂಗಳುಗಳ ಪಾವತಿಯನ್ನು ನಾನು ಸ್ವೀಕರಿಸಿಲ್ಲ:', received:'ಸ್ವೀಕರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿದ ತಿಂಗಳುಗಳು', missed:'ಸ್ವೀಕರಿಸಿಲ್ಲ ಎಂದು ಗುರುತಿಸಿದ ತಿಂಗಳುಗಳು', none:'ಯಾವುದೂ ದಾಖಲಾಗಿಲ್ಲ', count:'ಸ್ವೀಕರಿಸಿಲ್ಲ ಎಂದು ಗುರುತಿಸಿದ ತಿಂಗಳುಗಳ ಸಂಖ್ಯೆ', amount:'ಅಂದಾಜು ಮೊತ್ತ (ಪರಿಶೀಲಿಸದ ಮಾಸಿಕ ಮೊತ್ತದ ಆಧಾರದಲ್ಲಿ — UNVERIFIED)', differences:'ದಾಖಲೆಗಳಲ್ಲಿನ ಸಂಭವನೀಯ ವ್ಯತ್ಯಾಸಗಳು (ಖಚಿತ ಕಾರಣವಲ್ಲ):', request:'ದಯವಿಟ್ಟು ಕಾರಣವನ್ನು ಬರವಣಿಗೆಯಲ್ಲಿ ತಿಳಿಸಿ, ನಾನು ಕೈಗೊಳ್ಳಬೇಕಾದ ಕ್ರಮ ಮತ್ತು ನಿರೀಕ್ಷಿತ ಪಾವತಿ ದಿನಾಂಕವನ್ನು ತಿಳಿಸಿ.', closing:'ಧನ್ಯವಾದಗಳು.', reference:'ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ: ______________________________', date:'ದಿನಾಂಕ: ______________________________', signature:'ಸಹಿ: ______________________________', contact:'ಸಂಪರ್ಕ: ______________________________', aadhaar:'ಆಧಾರ್',ration:'ಪಡಿತರ ಚೀಟಿ',passbook:'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್',portal:'ಪೋರ್ಟಲ್ ನಮೂದು',name:'ಹೆಸರು',dob:'ಜನ್ಮ ದಿನಾಂಕ',address:'ವಿಳಾಸ', note:'ಕನ್ನಡ ಅನುವಾದವನ್ನು ಮಾತೃಭಾಷಿಕರು ಪರಿಶೀಲಿಸಬೇಕಿದೆ.' }
} as const;
const descriptions:Record<LetterLanguage,Partial<Record<Flag,string>>> = {
 en:{TRANSLITERATED_MATCH:'appears to match across scripts; please confirm',FORMAT_ONLY:'format differs',WORD_ORDER:'name order differs',INITIAL_VS_FULL:'initial and full name may correspond',SPELLING_VARIANT:'spelling differs slightly',PARTIAL_NAME_DIFFERENCE:'name part differs',MISSING_TOKEN:'a name part is missing',DIFFERENT_NAME:'names differ',DOB_FORMAT:'date format differs',DOB_MISMATCH:'dates differ',INVALID_DATE:'date needs checking',PINCODE_MISMATCH:'PIN codes differ',ADDRESS_PARTIAL:'address words differ'},
 kn:{TRANSLITERATED_MATCH:'ಬೇರೆ ಲಿಪಿಗಳಲ್ಲಿ ಹೊಂದುವಂತೆ ಕಾಣುತ್ತದೆ; ದಯವಿಟ್ಟು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ',FORMAT_ONLY:'ರೂಪದಲ್ಲಿ ವ್ಯತ್ಯಾಸ',WORD_ORDER:'ಹೆಸರಿನ ಕ್ರಮದಲ್ಲಿ ವ್ಯತ್ಯಾಸ',INITIAL_VS_FULL:'ಮೊದಲಕ್ಷರ ಮತ್ತು ಪೂರ್ಣ ಹೆಸರು ಹೊಂದಿರಬಹುದು',SPELLING_VARIANT:'ಕಾಗುಣಿತದಲ್ಲಿ ಸ್ವಲ್ಪ ವ್ಯತ್ಯಾಸ',PARTIAL_NAME_DIFFERENCE:'ಹೆಸರಿನ ಭಾಗದಲ್ಲಿ ವ್ಯತ್ಯಾಸ',MISSING_TOKEN:'ಹೆಸರಿನ ಒಂದು ಭಾಗ ಕಾಣೆಯಾಗಿದೆ',DIFFERENT_NAME:'ಹೆಸರುಗಳು ಭಿನ್ನವಾಗಿವೆ',DOB_FORMAT:'ದಿನಾಂಕದ ರೂಪ ಭಿನ್ನವಾಗಿದೆ',DOB_MISMATCH:'ದಿನಾಂಕಗಳು ಭಿನ್ನವಾಗಿವೆ',INVALID_DATE:'ದಿನಾಂಕವನ್ನು ಪರಿಶೀಲಿಸಬೇಕು',PINCODE_MISMATCH:'ಪಿನ್ ಕೋಡ್‌ಗಳು ಭಿನ್ನವಾಗಿವೆ',ADDRESS_PARTIAL:'ವಿಳಾಸದ ಪದಗಳು ಭಿನ್ನವಾಗಿವೆ'}
};
export function formatMonth(month:string,language:LetterLanguage):string {
 const match=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(month); if(!match)return month;
 return new Intl.DateTimeFormat(language==='kn'?'kn-IN':'en-IN',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(+match[1],+match[2]-1,1)));
}
export function buildLetter(entries:LedgerEntry[],record:DocumentRecord | undefined, amount:number, language:LetterLanguage):string | null {
 const rows=entries.filter(entry=>entry.schemeId==='gruha');
 const missed=rows.filter(entry=>entry.status==='not_received').map(entry=>entry.month).sort(); if(!missed.length)return null;
 const received=rows.filter(entry=>entry.status==='received').map(entry=>entry.month).sort();
 const t=text[language]; const sample=!!record?.sample || rows.some(entry=>entry.sample);
 const ref=record?.documents.aadhaar; const pin=ref?.address.match(/(?<!\d)\d{6}(?!\d)/)?.[0] ?? '';
 const differences:string[]=[];
 for(const kind of ['ration','passbook','portal'] as DocumentKind[]) { const other=record?.documents[kind]; if(!ref || !other)continue;
  for(const [field,compare] of [['name',compareNames],['dob',compareDates],['address',compareAddresses]] as const) {
   const result=compare(ref[field],other[field]);
   for(const flag of result.flags) {const explanation=descriptions[language][flag]; if(explanation) differences.push(`- ${t.aadhaar} / ${t[kind]} — ${t[field]}: ${explanation}`);}
  }
 }
 const list=(months:string[])=>months.length?months.map(month=>formatMonth(month,language)).join(', '):t.none;
 return [sample?t.sample:'',t.to,t.office,'',t.subject,'',`${t.applicant}: ${ref?.name ?? ''}`,`${t.pin}: ${pin}`,'',t.greeting,t.statement,`${t.missed}: ${list(missed)}`,`${t.received}: ${list(received)}`,`${t.count}: ${missed.length}`,`${t.amount}: ₹${(missed.length*amount).toLocaleString(language==='kn'?'kn-IN':'en-IN')}`,'',...(differences.length?[t.differences,...differences,'']:[]),t.request,'',t.closing,'',t.reference,t.date,t.signature,t.contact].filter((line,index,array)=>line!=='' || (index>0 && index<array.length-1)).join('\n').trim();
}
