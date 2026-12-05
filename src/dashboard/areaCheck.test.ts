import {describe,it,expect,vi} from 'vitest';
import {checkArea} from './areaCheck';
const options={url:'https://example.com',key:'sb_publishable_test',online:true};
const gap={start:'2026-11',length:2};
const row={scheme_id:'gruha',area_code:'560098',is_sample:true,gap_start:'2026-11',gap_len:2,n:31,total:40};
describe('area check',()=>{
 it('queries the selected sample group and finds a matching strong gap',async()=>{const fetcher=vi.fn().mockResolvedValue({ok:true,json:async()=>[row]});expect(await checkArea('560098',true,gap,{...options,fetcher})).toEqual({signal:{...gap,n:31,total:40}});expect(fetcher.mock.calls[0][0]).toContain('is_sample=eq.true');});
 it('does not mix real and sample data or accept weak groups',async()=>{const fetcher=vi.fn().mockResolvedValue({ok:true,json:async()=>[row,{...row,is_sample:false,n:4}]});expect(await checkArea('560098',false,gap,{...options,fetcher})).toEqual({reason:'no_match'});});
 it('reports offline, missing configuration, and errors',async()=>{expect(await checkArea('560098',true,gap,{...options,online:false})).toEqual({reason:'offline'});expect(await checkArea('560098',true,gap,{url:'',key:''})).toEqual({reason:'unconfigured'});expect(await checkArea('560098',true,gap,{...options,fetcher:vi.fn().mockRejectedValue(new Error())})).toEqual({reason:'error'});});
});
