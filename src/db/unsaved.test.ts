import {it,expect} from 'vitest';
import {readDirty,writeDirty} from './unsaved';
it('keeps scheme-specific warning markers without saving form contents',()=>{let raw='';const storage={getItem:()=>raw,setItem:(_key:string,value:string)=>{raw=value;}};writeDirty(storage,{gruha:true,scholarship:false});expect(readDirty(storage)).toEqual({gruha:true,scholarship:false});expect(raw).not.toContain('name');});
it('handles unavailable or corrupt storage',()=>{expect(readDirty({getItem:()=>'{'})).toEqual({});expect(()=>writeDirty({setItem:()=>{throw new Error('blocked');}},{gruha:true})).not.toThrow();});
