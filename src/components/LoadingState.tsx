import { useTranslation } from 'react-i18next';

export function LoadingState() {
  const { t } = useTranslation();
  return <div className="loading-state" role="status" aria-live="polite"><span className="loading-bars" aria-hidden="true"><i/><i/><i/></span><span>{t('loading')}</span></div>;
}
