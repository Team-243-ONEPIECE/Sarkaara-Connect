import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function AccessPreview({ mode }: { mode: 'login' | 'signup' }) {
  const { t } = useTranslation();
  const isLogin = mode === 'login';
  return <main className="access-preview">
    <section className="access-card">
      <Link to="/" className="public-brand access-brand"><span className="public-brand-mark">S</span><span>{t('landingTitle')}</span></Link>
      <div className="access-preview-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="M9 12h6M12 9v6"/></svg></div>
      <span className="public-eyebrow">{t('landingTitle')}</span>
      <h1>{t(isLogin ? 'authPreviewSignIn' : 'authPreviewSignUp')}</h1>
      <p className="access-intro">{t('authPreviewUnavailable')}</p>
      <div className="auth-notice" role="status"><strong>{t('authPreviewTitle')}</strong><p>{t('authPreviewNotice')}</p></div>
      <div className="access-fields"><label>{t('authEmail')}<input type="email" disabled placeholder={t('authPreviewUnavailable')}/></label><label>{t('authPassword')}<input type="password" disabled placeholder={t('authPreviewUnavailable')}/></label></div>
      <button type="button" disabled className="access-submit">{t(isLogin ? 'authPreviewSignIn' : 'authPreviewSignUp')}</button>
      <Link to="/app" className="button access-local-button">{t('authPreviewContinue')}</Link>
      <div className="access-switch">{isLogin ? <Link to="/signup">{t('landingSignUp')}</Link> : <Link to="/login">{t('landingSignIn')}</Link>}</div>
      <Link to="/" className="access-back">← {t('authPreviewBack')}</Link>
    </section>
  </main>;
}
