import {expect,it,vi} from 'vitest';
import {loadLive} from './live';
it('ignores unsafe small groups even if a server returns them',async()=>{const fetcher=vi.fn().mockImplementation(async (url:string)=>({ok:true,json:async()=>url.includes('summary_owners')?[{owner:'you',count:4},{owner:'bank',count:5}]:[]}));const data=await loadLive({url:'https://example.com',key:'public'},'gruha',fetcher);expect(data.owners).toEqual([{key:'bank',count:5}]);});
it('fails closed when summaries cannot be fetched',async()=>{await expect(loadLive({url:'https://example.com',key:'public'},'gruha',vi.fn().mockRejectedValue(new Error('offline')))).rejects.toThrow();});
