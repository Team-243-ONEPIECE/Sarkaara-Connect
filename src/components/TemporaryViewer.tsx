import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { validateViewerFile } from './viewerValidation';

type Preview = { url: string; pdf: boolean };
export function TemporaryViewer({ disabled = false }: { disabled?: boolean }) {
 const { t } = useTranslation();
 const currentUrl = useRef<string | null>(null);
 const [preview, setPreview] = useState<Preview | null>(null);
 const [error, setError] = useState('');
 function release() {
  if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
  currentUrl.current = null;
 }
 useEffect(() => () => { if (currentUrl.current) URL.revokeObjectURL(currentUrl.current); currentUrl.current = null; }, []);
 function select(event: ChangeEvent<HTMLInputElement>) {
  const file = event.currentTarget.files?.[0];
  // Do not retain the browser's file-input value or filename.
  event.currentTarget.value = '';
  if (!file) return;
  release(); setPreview(null); setError('');
  const validation = validateViewerFile(file);
  if (validation !== 'ok') { setError(validation === 'type' ? 'viewerTypeError' : 'viewerSizeError'); return; }
  try {
   const url = URL.createObjectURL(file);
   currentUrl.current = url;
   setPreview({ url, pdf: file.type === 'application/pdf' });
  } catch { setError('viewerOpenError'); }
 }
 function remove() { release(); setPreview(null); setError(''); }
 return <div className="screen-only space-y-3 rounded border border-slate-300 p-3">
  <p>{t('viewerPrivacy')}</p>
  <label className="block font-semibold">{t('viewerAdd')}<input className="mt-2 block min-h-12 w-full text-sm" type="file" disabled={disabled} accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf" onChange={select} /></label>
  <p className="text-sm">{t('viewerFormats')}</p>
  {error && <p role="alert" className="rounded bg-red-100 p-3 text-red-950">{t(error)}</p>}
  {preview && <div className="space-y-3">{preview.pdf ? <><iframe title={t('viewerPdfTitle')} src={preview.url} sandbox="" className="h-96 w-full rounded border border-slate-400" /><a className="inline-flex min-h-12 items-center font-bold underline" href={preview.url} target="_blank" rel="noopener noreferrer">{t('viewerOpen')}</a></> : <img src={preview.url} alt={t('viewerImageAlt')} className="max-h-96 max-w-full rounded border border-slate-400 object-contain" />}<div><button type="button" className="button secondary" onClick={remove}>{t('viewerRemove')}</button></div></div>}
 </div>;
}
