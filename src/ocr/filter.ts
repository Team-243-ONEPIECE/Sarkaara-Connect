import {parseDate} from '../engine/matcher';
export function normalizeDigits(value:string):string {return value.replace(/[೦-೯]/g,digit=>String(digit.charCodeAt(0)-0x0ce6));}
function validDate(value:string):boolean {const parsed=parseDate(value);return !!parsed && parsed.year>=1900 && parsed.year<=new Date().getFullYear();}
const datePattern=/(?<!\d)(?:\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})(?!\d)/g;
export function detectedDate(line:string):string | null {
 const dates=normalizeDigits(line).match(datePattern) ?? [];
 return dates.find(validDate) ?? null;
}
export function filterLines(text:string):string[] {
 const original=text.split(/\r?\n/);
 // Preserve offsets and break number runs where a valid date was removed.
 const normalized=normalizeDigits(original.join('\n')).replace(datePattern,match=>validDate(match)?'x'.repeat(match.length):match);
 const unsafeLines=new Set<number>();
 // Block long digit groups even if OCR split them across lines, spaces or hyphens.
 for(const match of normalized.matchAll(/\p{Nd}(?:[\s\-\u2010-\u2015]*\p{Nd}){6,}/gu)) {
  const start=normalized.slice(0,match.index).split('\n').length-1;
  const end=normalized.slice(0,match.index+match[0].length).split('\n').length-1;
  for(let index=start;index<=end;index++)unsafeLines.add(index);
 }
 const safeNormalized=normalized.split('\n');
 return original.map((line,index)=>({line:line.trim(),index})).filter(({line,index})=>line && !unsafeLines.has(index) && (safeNormalized[index].match(/\p{Nd}/gu) ?? []).length<7).map(({line})=>line);
}
