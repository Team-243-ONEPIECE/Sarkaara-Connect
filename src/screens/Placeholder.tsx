import { useTranslation } from 'react-i18next';
export function Placeholder({ dashboard = false }: { dashboard?: boolean }) { const { t } = useTranslation(); return <p>{t(dashboard ? 'dashboardNote' : 'placeholder')}</p>; }
