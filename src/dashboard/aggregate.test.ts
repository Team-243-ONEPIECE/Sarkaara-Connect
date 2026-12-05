import {expect,it} from 'vitest';
import {aggregate,groupCounts,type SampleRecord} from './aggregate';
it('suppresses four and reveals five with no totals',()=>{expect(groupCounts(['a','a','a','a',...Array(5).fill('b')])).toEqual([{key:'b',count:5}]);});
it('filters before applying suppression and deduplicates an issue within a record',()=>{const row:SampleRecord={scheme:'gruha',areaPin:'560001',owner:'you',issues:['name_mismatch','name_mismatch'],gapStart:'2026-01',gapLength:2,stage:null};expect(aggregate(Array(4).fill(row),'gruha').issues).toEqual([]);expect(aggregate(Array(5).fill(row),'gruha').issues).toEqual([{key:'name_mismatch',count:5}]);});
