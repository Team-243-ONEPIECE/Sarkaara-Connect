import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArchitectureStory } from '../components/ArchitectureStory';

function OverviewIcon({ kind }: { kind: 'challenge' | 'solution' | 'privacy' | 'flow' | 'feature' }) {
  const shapes = {
    challenge: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    solution: <><path d="M4 7h16M4 12h10M4 17h16"/><circle cx="18" cy="12" r="2"/></>,
    privacy: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    flow: <><circle cx="5" cy="6" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="5" cy="18" r="2"/><path d="M11 6h8M11 12h8M11 18h8"/></>,
    feature: <><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/></>,
  };
  return <svg className="overview-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{shapes[kind]}</svg>;
}

export function LandingPage() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);
  const closeMenu = () => setMenuOpen(false);
  const objectives = ['projectObjective1', 'projectObjective2', 'projectObjective3'];
  const features = ['projectFeatureLedger', 'projectFeatureDocuments', 'projectFeatureGuidance', 'projectFeatureScholarship', 'projectFeatureRequest', 'projectFeatureDashboard'];
  const steps = ['projectStep1', 'projectStep2', 'projectStep3', 'projectStep4'];
  return <div className="public-site">
    <header className="public-nav">
      <Link to="/" className="public-brand" aria-label={t('landingTitle')} onClick={closeMenu}><span className="public-brand-mark">S</span><span>{t('landingTitle')}</span></Link>
      <nav className={`public-nav-links ${menuOpen ? 'open' : ''}`} aria-label={t('navigation')}>
        <a href="#home" onClick={closeMenu}>{t('landingHome')}</a>
        <a href="#about" onClick={closeMenu}>{t('landingAbout')}</a>
        <a href="#project-overview" onClick={closeMenu}>{t('landingOverview')}</a>
        <Link className="public-mobile-open-app" to="/app" onClick={closeMenu}>{t('landingOpenApp')}</Link>
        <Link className="public-mobile-auth" to="/signup" onClick={closeMenu}>{t('landingSignUp')}</Link>
      </nav>
      <div className="public-nav-actions"><Link to="/app" className="public-open-app">{t('landingOpenApp')}</Link><Link to="/signup" className="public-signup">{t('landingSignUp')}</Link><Link to="/login" className="public-signin">{t('landingSignIn')}</Link></div>
      <button className="public-menu-button" type="button" aria-label={t(menuOpen ? 'landingCloseMenu' : 'landingOpenMenu')} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? '×' : '☰'}</button>
    </header>
    <main id="home" className="public-main">
      <ArchitectureStory className="public-architecture"/>
      <section id="project-overview" className="public-overview">
        <div className="public-overview-heading">
          <span className="public-eyebrow">{t('landingOverview')}</span>
          <h2>{t('landingTitle')}</h2>
          <p>{t('projectIntro')}</p>
          <span className="prototype-label">{t('projectPrototypeNote')}</span>
        </div>
        <div id="about" className="overview-intro-grid">
          <article className="overview-info-card"><span className="overview-icon-wrap"><OverviewIcon kind="challenge"/></span><span className="public-eyebrow">01 · {t('landingAbout')}</span><h3>{t('projectProblemTitle')}</h3><p>{t('projectProblem')}</p></article>
          <article className="overview-info-card overview-solution-card"><span className="overview-icon-wrap"><OverviewIcon kind="solution"/></span><span className="public-eyebrow">02 · {t('landingTitle')}</span><h3>{t('projectSolutionTitle')}</h3><p>{t('projectSolution')}</p></article>
        </div>
        <section className="overview-subsection"><div className="subsection-heading"><span className="overview-icon-wrap"><OverviewIcon kind="privacy"/></span><div><span className="public-eyebrow">03 · {t('landingOverview')}</span><h3>{t('projectObjectivesTitle')}</h3></div></div><div className="objective-grid">{objectives.map((key, index) => <article className="objective-card" key={key}><span>0{index + 1}</span><p>{t(key)}</p></article>)}</div></section>
        <section className="overview-subsection"><div className="subsection-heading"><span className="overview-icon-wrap"><OverviewIcon kind="feature"/></span><div><span className="public-eyebrow">04 · {t('landingOverview')}</span><h3>{t('projectFeaturesTitle')}</h3></div></div><div className="feature-grid">{features.map((key, index) => <article className="feature-card" key={key}><span className="feature-index">0{index + 1}</span><p>{t(key)}</p></article>)}</div></section>
        <section className="overview-subsection process-section"><div className="subsection-heading"><span className="overview-icon-wrap"><OverviewIcon kind="flow"/></span><div><span className="public-eyebrow">05 · {t('landingOverview')}</span><h3>{t('projectHowTitle')}</h3></div></div><ol className="process-list">{steps.map((key, index) => <li key={key}><span>{index + 1}</span><p>{t(key)}</p></li>)}</ol></section>
        <div className="overview-bottom-grid">
          <article className="impact-card"><span className="public-eyebrow">{t('projectImpactTitle')}</span><p>{t('projectImpact')}</p></article>
          <article className="data-card"><span className="overview-icon-wrap"><OverviewIcon kind="privacy"/></span><h3>{t('projectPrivacyTitle')}</h3><p>{t('projectPrivacy')}</p></article>
        </div>
        <div className="technology-note"><span className="public-eyebrow">{t('projectTechTitle')}</span><p>{t('projectTech')}</p></div>
      </section>
    </main>
    <footer className="public-footer"><Link to="/" className="public-brand"><span className="public-brand-mark">S</span><span>{t('landingTitle')}</span></Link><p>{t('publicFooter')}</p><Link to="/app">{t('landingOpenApp')} ↗</Link></footer>
  </div>;
}
