export type DiffCharacter = { value: string; changed: boolean };
// Longest common subsequence gives readable character-level differences without a dependency.
export function diffCharacters(left: string, right: string): [DiffCharacter[], DiffCharacter[]] {
 const a=Array.from(left), b=Array.from(right);
 // Avoid allocating an unbounded matrix for unusually long pasted text.
 if(a.length*b.length>250000) return [a.map(value=>({value,changed:true})),b.map(value=>({value,changed:true}))];
 const table=Array.from({length:a.length+1},()=>new Uint32Array(b.length+1));
 for(let i=a.length-1;i>=0;i--) for(let j=b.length-1;j>=0;j--) table[i][j]=a[i]===b[j]?table[i+1][j+1]+1:Math.max(table[i+1][j],table[i][j+1]);
 const x:DiffCharacter[]=[], y:DiffCharacter[]=[]; let i=0,j=0;
 while(i<a.length || j<b.length) {
  if(i<a.length && j<b.length && a[i]===b[j]) {x.push({value:a[i++],changed:false});y.push({value:b[j++],changed:false});}
  else if(j<b.length && (i===a.length || table[i][j+1]>=table[i+1][j])) y.push({value:b[j++],changed:true});
  else x.push({value:a[i++],changed:true});
 }
 return [x,y];
}
