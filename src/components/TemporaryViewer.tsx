import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { validateViewerFile } from './viewerValidation';
import { detectedDate, filterLines } from '../ocr/filter';
import type { OcrSession } from '../ocr/recognize';

type Preview = { url: string; pdf: boolean };
export function TemporaryViewer({ disabled = false, onUse }: { disabled?: boolean; onUse:(field:'name'|'dob'|'address',value:string)=>void }) {
 const { t } = useTranslation();
 const currentUrl = useRef<string | null>(null); const currentFile=useRef<File|null>(null); const session=useRef<OcrSession|null>(null); const run=useRef(0);
 const [preview, setPreview] = useState<Preview | null>(null); const [error, setError] = useState('');
 const [lines,setLines]=useState<string[]>([]); const [running,setRunning]=useState(false); const [progress,setProgress]=useState(0); const [ocrError,setOcrError]=useState(false); const [completed,setCompleted]=useState(false);
 function cancel() {run.current++;session.current?.terminate();session.current=null;setRunning(false);setLines([]);setProgress(0);setOcrError(false);setCompleted(false);}
 function release() { cancel(); currentFile.current=null; if (currentUrl.current) URL.revokeObjectURL(currentUrl.current); currentUrl.current = null; }
 useEffect(() => () => {run.current++;session.current?.terminate();session.current=null;currentFile.current=null;if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);currentUrl.current = null;}, []);
 function select(event: ChangeEvent<HTMLInputElement>) {
  const file = event.currentTarget.files?.[0];event.currentTarget.value = '';
  if (!file) return;
  release(); setPreview(null); setError('');
  const validation = validateViewerFile(file);
  if (validation !== 'ok') { setError(validation === 'type' ? 'viewerTypeError' : 'viewerSizeError'); return; }
  try { const url = URL.createObjectURL(file);currentUrl.current = url;currentFile.current=file;setPreview({ url, pdf: file.type === 'application/pdf' }); } catch { setError('viewerOpenError'); }
 }
 function remove() { release(); setPreview(null); setError(''); }
 async function read() {
  const file=currentFile.current;if(!file || file.type==='application/pdf')return;
  cancel(); const token=++run.current;setRunning(true);
  let worker:OcrSession|null=null;
  try {
   const module=await import('../ocr/recognize');if(token!==run.current)return;
   worker=new module.OcrSession(fraction=>{if(token===run.current)setProgress(fraction);});session.current=worker;
   const raw=await worker.recognize(file);if(token!==run.current)return;
   setLines(filterLines(raw));setCompleted(true);
  } catch {if(token===run.current)setOcrError(true);} finally {worker?.terminate();if(session.current===worker)session.current=null;if(token===run.current)setRunning(false);}
 }
 return <div className="screen-only space-y-3 rounded border border-slate-300 p-3">
  <p>{t('viewerPrivacy')}</p>
  <label className="block font-semibold">{t('viewerAdd')}<input className="mt-2 block min-h-12 w-full text-sm" type="file" disabled={disabled} accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf" onChange={select} /></label>
  <p className="text-sm">{t('viewerFormats')}</p>
  {error && <p role="alert" className="rounded bg-red-100 p-3 text-red-950">{t(error)}</p>}
  {preview && <div className="space-y-3">{preview.pdf ? <><iframe title={t('viewerPdfTitle')} src={preview.url} sandbox="" className="h-96 w-full rounded border border-slate-400" /><a className="inline-flex min-h-12 items-center font-bold underline" href={preview.url} target="_blank" rel="noopener noreferrer">{t('viewerOpen')}</a></> : <><img src={preview.url} alt={t('viewerImageAlt')} className="max-h-96 max-w-full rounded border border-slate-400 object-contain" /><p>{t('ocrWarning')}</p><p>{t('ocrPrivacy')}</p><div className="flex flex-wrap gap-2"><button type="button" className="button secondary" disabled={running || disabled} onClick={()=>void read()}>{t('ocrRead')}</button>{running && <button type="button" className="button secondary" onClick={cancel}>{t('ocrCancel')}</button>}</div>{running && <p role="status">{t('ocrProgress',{progress:Math.round(progress*100)})}</p>}{ocrError && <p role="alert">{t('ocrFailure')}</p>}{completed && !lines.length && <p>{t('ocrNoLines')}</p>}{lines.map((line,index)=><div key={index} className="space-y-2 rounded border border-slate-400 p-3"><p className="break-words">{line}</p><div className="flex flex-wrap gap-2"><button type="button" className="button secondary" onClick={()=>onUse('name',line)}>{t('ocrUseName')}</button><button type="button" className="button secondary" onClick={()=>onUse('address',line)}>{t('ocrUseAddress')}</button>{detectedDate(line) && <button type="button" className="button secondary" onClick={()=>onUse('dob',detectedDate(line)!)}>{t('ocrUseDate')}</button>}</div></div>)}</>}<div><button type="button" className="button secondary" onClick={remove}>{t('viewerRemove')}</button></div></div>}
 </div>;
}
