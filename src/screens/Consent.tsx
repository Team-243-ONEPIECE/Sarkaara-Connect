import { useTranslation } from 'react-i18next';
export function Consent({ share, onChange }: { share: boolean; onChange: (value: boolean) => void }) {
 const { t } = useTranslation();
 return <div className="space-y-5"><p>{t('privacy')}</p><label className="flex min-h-12 items-start gap-3"><input className="mt-1 h-5 w-5" type="checkbox" checked={share} onChange={e => onChange(e.target.checked)} />{t('share')}</label><p>{t('shareNote')}</p></div>;
}
