import { crossScriptReadings, crossScriptPhonetic } from './transliterate';
export type Flag = 'TRANSLITERATED_MATCH' | 'EXACT' | 'FORMAT_ONLY' | 'WORD_ORDER' | 'INITIAL_VS_FULL' | 'SPELLING_VARIANT' | 'PARTIAL_NAME_DIFFERENCE' | 'MISSING_TOKEN' | 'DIFFERENT_NAME' | 'NOT_COMPARED' | 'DOB_FORMAT' | 'DOB_MISMATCH' | 'INVALID_DATE' | 'PINCODE_MISMATCH' | 'ADDRESS_PARTIAL';
export type Severity = 'info' | 'medium' | 'high';
export type MatchResult = { flags: Flag[]; severity: Severity; possibleSwap?: boolean };
export const thresholds = { shortSpellingMin: 4, longSpellingMin: 7, shortDistance: 1, longDistance: 2, sharedPrefix: 5 } as const;
const severity: Record<Flag, Severity> = { TRANSLITERATED_MATCH:'info', EXACT:'info', FORMAT_ONLY:'info', WORD_ORDER:'medium', INITIAL_VS_FULL:'medium', SPELLING_VARIANT:'medium', PARTIAL_NAME_DIFFERENCE:'high', MISSING_TOKEN:'high', DIFFERENT_NAME:'high', NOT_COMPARED:'info', DOB_FORMAT:'info', DOB_MISMATCH:'high', INVALID_DATE:'high', PINCODE_MISMATCH:'high', ADDRESS_PARTIAL:'medium' };
function result(flags: Flag[], possibleSwap = false): MatchResult {
 const rank = { info: 0, medium: 1, high: 2 };
 return { flags, severity: flags.reduce<Severity>((highest, flag) => rank[severity[flag]] > rank[highest] ? severity[flag] : highest, 'info'), ...(possibleSwap ? { possibleSwap: true } : {}) };
}
export function normalizeName(value: string): string {
 return value.normalize('NFC').toLocaleLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').split(/\s+/u).filter(word => word && !['smt','sri','mr','mrs','kumari','dr'].includes(word)).join(' ');
}
function distance(a: string, b: string): number {
 const left = Array.from(a), right = Array.from(b);
 let row = Array.from({length: right.length + 1}, (_, i) => i);
 for (let i = 1; i <= left.length; i++) { const next = [i]; for (let j = 1; j <= right.length; j++) next[j] = Math.min(next[j-1]+1, row[j]+1, row[j-1]+(left[i-1] === right[j-1] ? 0 : 1)); row = next; }
 return row[right.length];
}
function relation(a: string, b: string): { flag: Flag | null; cost: number } {
 if (a === b) return {flag:null,cost:0};
 const aa=Array.from(a), bb=Array.from(b);
 if ((aa.length === 1 && bb.length > 1 && aa[0] === bb[0]) || (bb.length === 1 && aa.length > 1 && aa[0] === bb[0])) return {flag:'INITIAL_VS_FULL',cost:1};
 const length=Math.max(aa.length,bb.length), limit=length >= thresholds.longSpellingMin ? thresholds.longDistance : length >= thresholds.shortSpellingMin ? thresholds.shortDistance : 0;
 if (limit && distance(a,b) <= limit) return {flag:'SPELLING_VARIANT',cost:2};
 let prefix=0; while (prefix < Math.min(aa.length,bb.length) && aa[prefix] === bb[prefix]) prefix++;
 if (prefix >= thresholds.sharedPrefix) return {flag:'PARTIAL_NAME_DIFFERENCE',cost:3};
 return {flag:'DIFFERENT_NAME',cost:5};
}
export function compareNames(left: string, right: string, allowCrossScript = true): MatchResult {
 if (!left.trim() || !right.trim()) return result(['NOT_COMPARED']);
 if (left === right) return result(['EXACT']);
 const cross=allowCrossScript ? crossScriptReadings(left,right) : null;
 if(cross) {
  const a=crossScriptPhonetic(normalizeName(cross.left)), b=crossScriptPhonetic(normalizeName(cross.right));
  if(a && a===b) return result(['TRANSLITERATED_MATCH']);
  return compareNames(a,b,false);
 }
 const a=normalizeName(left).split(' ').filter(Boolean), b=normalizeName(right).split(' ').filter(Boolean);
 if (!a.length || !b.length) return result(['NOT_COMPARED']);
 if (a.join(' ') === b.join(' ')) return result(['FORMAT_ONLY']);
 // Pair exact tokens first, then best remaining relationships; each token is used once.
 const pairs: {i:number;j:number;flag:Flag|null}[]=[]; const usedA=new Set<number>(), usedB=new Set<number>();
 for (let i=0;i<a.length;i++) { const j=b.findIndex((token,k) => !usedB.has(k) && token === a[i]); if(j>=0) { pairs.push({i,j,flag:null}); usedA.add(i); usedB.add(j); } }
 const candidates=a.flatMap((x,i) => b.map((y,j) => ({i,j,...relation(x,y)}))).filter(x => !usedA.has(x.i) && !usedB.has(x.j)).sort((x,y) => x.cost-y.cost || x.i-y.i || x.j-y.j);
 for (const c of candidates) if (!usedA.has(c.i) && !usedB.has(c.j)) { pairs.push(c); usedA.add(c.i); usedB.add(c.j); }
 const flags: Flag[]=[];
 const ordered=[...pairs].sort((x,y)=>x.i-y.i);
 if (ordered.some((pair,i) => i>0 && ordered[i-1].j>pair.j)) flags.push('WORD_ORDER');
 for (const pair of pairs) if (pair.flag && !flags.includes(pair.flag)) flags.push(pair.flag);
 if (a.length !== b.length) flags.push('MISSING_TOKEN');
 return result(flags.length ? flags : ['DIFFERENT_NAME']);
}
export function parseDate(value: string): {year:number;month:number;day:number} | null {
 let m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
 let day:number,month:number,year:number;
 if(m) { day=+m[1]; month=+m[2]; year=+m[3]; }
 else { m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim()); if(!m) return null; year=+m[1]; month=+m[2]; day=+m[3]; }
 if(year<1 || month<1 || month>12 || day<1) return null;
 const leap=year%4===0 && (year%100!==0 || year%400===0);
 if(day>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][month-1]) return null;
 return {year,month,day};
}
export function compareDates(left:string,right:string): MatchResult {
 if(!left.trim() || !right.trim()) return result(['NOT_COMPARED']);
 const a=parseDate(left), b=parseDate(right); if(!a || !b) return result(['INVALID_DATE']);
 if(a.year===b.year && a.month===b.month && a.day===b.day) return result([left===right ? 'EXACT' : 'DOB_FORMAT']);
 return result(['DOB_MISMATCH'], a.year===b.year && a.month===b.day && a.day===b.month);
}
export function compareAddresses(left:string,right:string): MatchResult {
 if(!left.trim() || !right.trim()) return result(['NOT_COMPARED']);
 if(left===right) return result(['EXACT']);
 const pins=(s:string): string[] => s.match(/(?<!\d)\d{6}(?!\d)/g) ?? [];
 const a=pins(left), b=pins(right); const flags:Flag[]=[];
 if(a.length && b.length && (a.length !== b.length || a.some(pin=>!b.includes(pin)))) flags.push('PINCODE_MISMATCH');
 const words=(s:string) => new Set(s.normalize('NFC').toLocaleLowerCase().replace(/\d{6}/g,' ').split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean));
 const x=words(left), y=words(right);
 if(x.size !== y.size || [...x].some(word=>!y.has(word))) flags.push('ADDRESS_PARTIAL');
 return result(flags.length ? flags : ['FORMAT_ONLY']);
}
