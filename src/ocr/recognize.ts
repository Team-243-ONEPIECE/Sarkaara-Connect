// Tesseract's bundled browser worker is controlled directly so it can be terminated
// even while its core or languages are still initializing. No OCR data is logged.
function localBase():URL {const base=new URL(import.meta.env.BASE_URL,window.location.origin);if(base.origin!==window.location.origin)throw new Error('OCR assets must be local');return new URL('ocr/',base);}
type Progress = (fraction:number)=>void;
type Pending = {resolve:(value:unknown)=>void;reject:()=>void};
export class OcrSession {
 private worker:Worker | null;
 private pending=new Map<string,Pending>();
 private counter=0;
 constructor(private onProgress:Progress) {
  this.worker=new Worker(new URL('worker.min.js',localBase()));
  this.worker.onmessage=event=>{const message=event.data;const job=this.pending.get(message.jobId);if(message.status==='progress'){const progress=Number(message.data?.progress);if(Number.isFinite(progress))this.onProgress(Math.max(0,Math.min(1,progress)));return;}if(!job)return;this.pending.delete(message.jobId);if(message.status==='resolve')job.resolve(message.data);else job.reject();};
  this.worker.onerror=event=>{event.preventDefault();this.terminate();};
 }
 private request(action:string,payload:unknown):Promise<unknown> {
  if(!this.worker)return Promise.reject();
  const jobId=String(++this.counter);
  return new Promise((resolve,reject)=>{this.pending.set(jobId,{resolve,reject});try{this.worker!.postMessage({workerId:'local-ocr',jobId,action,payload});}catch{this.pending.delete(jobId);reject();}});
 }
 async recognize(file:File):Promise<string> {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Unsupported image');
  const base=localBase().href.replace(/\/$/,'');
  await this.request('load',{options:{lstmOnly:true,corePath:base,logging:false}});
  await this.request('loadLanguage',{langs:['eng','kan'],options:{langPath:base,cacheMethod:'none',gzip:true,lstmOnly:true}});
  await this.request('initialize',{langs:'eng+kan',oem:1,config:{}});
  const image=new Uint8Array(await file.arrayBuffer());
  const data=await this.request('recognize',{image,options:{},output:{text:true}}) as {text?:unknown};
  if(typeof data?.text!=='string')throw new Error('OCR unavailable');
  return data.text;
 }
 terminate():void {
  this.worker?.terminate();this.worker=null;
  for(const job of this.pending.values())job.reject();
  this.pending.clear();
 }
}
