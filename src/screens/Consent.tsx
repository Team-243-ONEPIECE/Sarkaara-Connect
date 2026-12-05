import { useTranslation } from 'react-i18next';
export function Consent({ share, onChange }: { share: boolean; onChange: (value: boolean) => void }) {
 const { t } = useTranslation();
 return <div className="privacy-screen">
  <section className="privacy-hero"><span className="privacy-shield" aria-hidden="true">✓</span><div><span className="eyebrow">{t('consent')}</span><h2>{t('privacyTitle')}</h2><p>{t('privacy')}</p></div></section>
  <section className="privacy-consent"><div className="consent-copy"><h2>{t('shareTitle')}</h2><p>{t('shareNote')}</p></div><label className="consent-toggle"><input type="checkbox" checked={share} onChange={e => onChange(e.target.checked)} /><span className="toggle-visual" aria-hidden="true"/><span className="consent-label">{t('share')}</span></label><p className="consent-state" role="status">{share ? t('sharingAllowed') : t('sharingOff')}</p></section>
  <section className="privacy-points"><div><strong>01</strong><span>{t('localDataPoint')}</span></div><div><strong>02</strong><span>{t('noUploadPoint')}</span></div><div><strong>03</strong><span>{t('reviewSharePoint')}</span></div></section>
 </div>;
}
