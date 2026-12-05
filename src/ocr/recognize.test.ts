import {afterEach,expect,it,vi} from 'vitest';
import {OcrSession} from './recognize';
class FakeWorker {
 static last:FakeWorker;
 onmessage:((event:{data:unknown})=>void)|null=null;
 onerror:((event:{preventDefault:()=>void})=>void)|null=null;
 terminated=false;messages:{jobId:string;action:string;payload:unknown}[]=[];
 constructor(){FakeWorker.last=this;}
 postMessage(message:{jobId:string;action:string;payload:unknown}){this.messages.push(message);}
 terminate(){this.terminated=true;}
}
afterEach(()=>vi.unstubAllGlobals());
it('terminates a worker even during initialization and rejects its pending job',async()=>{vi.stubGlobal('window',{location:{origin:'http://localhost'}});vi.stubGlobal('Worker',FakeWorker);const session=new OcrSession(()=>{});const pending=session.recognize(new File(['fictional'],'sample.png',{type:'image/png'}));expect(FakeWorker.last.messages[0].action).toBe('load');session.terminate();await expect(pending).rejects.toBeUndefined();expect(FakeWorker.last.terminated).toBe(true);});
it('rejects PDFs before starting recognition',async()=>{vi.stubGlobal('window',{location:{origin:'http://localhost'}});vi.stubGlobal('Worker',FakeWorker);const session=new OcrSession(()=>{});await expect(session.recognize(new File(['fictional'],'sample.pdf',{type:'application/pdf'}))).rejects.toThrow('Unsupported image');expect(FakeWorker.last.messages).toEqual([]);session.terminate();});
