export type SampleRecord = { scheme:'gruha'|'scholarship'; areaPin:string; owner:'you'|'bank'|'institute'|'system'|'unknown'; issues:string[]; gapStart:string|null; gapLength:number|null; stage:string|null };
export type Group = { key:string; count:number };
export const MIN_GROUP=5;
export function groupCounts(values:string[]):Group[] {
 const counts=new Map<string,number>();for(const value of values)counts.set(value,(counts.get(value)??0)+1);
 return [...counts].filter(([,count])=>count>=MIN_GROUP).map(([key,count])=>({key,count})).sort((a,b)=>a.key.localeCompare(b.key));
}
export function aggregate(records:SampleRecord[],scheme:SampleRecord['scheme']) {
 const rows=records.filter(record=>record.scheme===scheme);
 return { owners:groupCounts(rows.map(row=>row.owner)), issues:groupCounts(rows.flatMap(row=>[...new Set(row.issues)])), stages:groupCounts(rows.flatMap(row=>row.stage?[row.stage]:[])), gaps:groupCounts(rows.flatMap(row=>row.gapStart?[row.gapStart]:[])) };
}
