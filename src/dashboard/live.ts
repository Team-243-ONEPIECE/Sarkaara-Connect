import type {Group} from './aggregate';
type Config={url:string;key:string};
type Data={owners:Group[];issues:Group[];stages:Group[];gaps:Group[]};
export async function loadLive(config:Config,scheme:string,fetcher:typeof fetch=fetch):Promise<Data> {
 const names=['summary_owners','summary_issues','summary_stages','summary_gaps'] as const;
 const rows=await Promise.all(names.map(async name=>{const response=await fetcher(`${config.url}/rest/v1/${name}?scheme_id=eq.${encodeURIComponent(scheme)}`,{headers:{apikey:config.key,Authorization:`Bearer ${config.key}`},credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw new Error('Summary unavailable');const data:unknown=await response.json();if(!Array.isArray(data))throw new Error('Invalid summary');return data as Record<string,unknown>[];}));
 const toGroups=(values:Record<string,unknown>[],key:string):Group[]=>values.flatMap(row=>typeof row[key]==='string' && typeof row.count==='number' && Number.isSafeInteger(row.count) && row.count>=5?[{key:row[key] as string,count:row.count}]:[]);
 // The chart contains only already-visible area/gap/length groups. Do not display an all-record total.
 const gaps=new Map<string,number>();for(const group of toGroups(rows[3],'gap_start'))gaps.set(group.key,(gaps.get(group.key)??0)+group.count);
 return {owners:toGroups(rows[0],'owner'),issues:toGroups(rows[1],'issue'),stages:toGroups(rows[2],'stage'),gaps:[...gaps].map(([key,count])=>({key,count}))};
}
