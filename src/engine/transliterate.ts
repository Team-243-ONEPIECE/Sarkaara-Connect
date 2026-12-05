import Sanscript from '@indic-transliteration/sanscript';

// Only compare pure Kannada-script and pure Latin-script names across scripts.
function script(value:string): 'kannada'|'latin'|'other' {
 const letters=Array.from(value.normalize('NFC')).filter(c=>/\p{L}/u.test(c));
 if(!letters.length)return 'other';
 if(letters.every(c=>/\p{Script=Kannada}/u.test(c)))return 'kannada';
 if(letters.every(c=>/\p{Script=Latin}/u.test(c)))return 'latin';
 return 'other';
}
function reading(value:string):string {
 const withoutHonorifics=value.normalize('NFC').replace(/(^|\s)(ಶ್ರೀಮತಿ|ಶ್ರೀ)(?=\s|\.|$)\.?/gu,'$1');
 // A dotted single Kannada consonant with a vowel sign is an initial, e.g. ಕೆ. = K.
 const withInitials=withoutHonorifics.replace(/(^|\s)([\u0c95-\u0cb9][\u0cbe-\u0ccc]?)\.(?=\s|$)/gu,(_,prefix:string,initial:string)=>`${prefix}${toLatin(initial).charAt(0)}.`);
 return toLatin(withInitials);
}
function toLatin(value:string):string {
 const iast=Sanscript.t(value,'kannada','iast').normalize('NFD');
 // IAST sibilants have dots/accents; render them as sh before removing marks.
 return iast.replace(/s[\u0301\u0323]/gu,'sh').replace(/ṃ|ṁ/gu,'n').replace(/m\u0323/gu,'n').replace(/h\u0323/gu,'h').replace(/\p{M}/gu,'').normalize('NFC');
}
export function crossScriptReadings(left:string,right:string): {left:string;right:string} | null {
 const a=script(left),b=script(right);
 if(!((a==='kannada' && b==='latin') || (a==='latin' && b==='kannada')))return null;
 return {left:a==='kannada'?reading(left):left,right:b==='kannada'?reading(right):right};
}
// Used only across scripts: vowel length/diacritics, v/w, sh variants, and
// common aspirated/unaspirated spellings (e.g. Savita/Savitha). Doubled
// consonants are not collapsed. Original names remain untouched.
export function crossScriptPhonetic(value:string):string {
 return value.normalize('NFD').replace(/s[\u0301\u0323]/giu,'sh').replace(/\p{M}/gu,'').toLowerCase().replace(/ee/g,'i').replace(/oo/g,'u').replace(/([aeiou])\1+/g,'$1').replace(/w/g,'v').replace(/tch/g,'ch').replace(/(kh|gh|ch|jh|th|dh|ph|bh)/g,match=>match[0]);
}
