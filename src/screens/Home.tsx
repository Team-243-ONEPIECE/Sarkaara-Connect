import { useTranslation } from 'react-i18next';
export function Home({ scheme, onSelect }: { scheme: string; onSelect: (id: string) => void }) {
 const { t } = useTranslation();
 return <><h2 className="mb-4 text-xl">{t('choose')}</h2><div className="grid gap-3 sm:grid-cols-2">{['gruha','scholarship'].map(id => <button key={id} aria-pressed={scheme === id} onClick={() => onSelect(id)} className={'min-h-24 rounded-lg border-2 p-5 text-left text-lg font-bold ' + (scheme === id ? 'border-teal-800 bg-teal-100' : 'border-slate-400 bg-white')}>{t(id)} {scheme === id && <span className="block text-sm">✓ {t('selected')}</span>}</button>)}</div></>;
}
