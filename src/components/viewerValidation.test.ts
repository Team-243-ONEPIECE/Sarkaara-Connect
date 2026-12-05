import {describe,expect,it} from 'vitest';
import {MAX_VIEWER_BYTES,validateViewerFile} from './viewerValidation';
describe('temporary viewer file validation',()=>{
 it.each(['image/jpeg','image/png','image/webp','application/pdf'])('accepts %s up to 10 MB',type=>{expect(validateViewerFile({type,size:MAX_VIEWER_BYTES})).toBe('ok');});
 it.each(['image/gif','image/svg+xml','text/html','application/octet-stream',''])('rejects unsupported type %s',type=>{expect(validateViewerFile({type,size:10})).toBe('type');});
 it('rejects files larger than 10 MB',()=>expect(validateViewerFile({type:'application/pdf',size:MAX_VIEWER_BYTES+1})).toBe('size'));
});
