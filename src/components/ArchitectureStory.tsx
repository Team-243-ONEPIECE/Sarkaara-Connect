import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const videoPath = '/videos/vidhana-soudha.mp4';
const posterPath = '/videos/vidhana-soudha-poster.svg';
const sourceFrameRate = 24;

export function ArchitectureStory({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (reducedMotion || videoUnavailable || !video) return;

    let frame = 0;
    let seekInFlight = video.seeking;

    const updateVideoFrame = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const section = sectionRef.current;
        const stage = stageRef.current;
        const media = videoRef.current;
        if (!section || !stage || !media || !Number.isFinite(media.duration) || media.duration <= 0 || media.readyState < HTMLMediaElement.HAVE_METADATA) return;

        const nav = document.querySelector<HTMLElement>('.topbar');
        const topOffset = nav?.getBoundingClientRect().height ?? 0;
        const scrollRange = section.offsetHeight - stage.offsetHeight;
        if (scrollRange <= 0) return;
        const progress = Math.min(1, Math.max(0, (topOffset - section.getBoundingClientRect().top) / scrollRange));
        const frameCount = Math.max(1, Math.round(media.duration * sourceFrameRate));
        const frameIndex = Math.min(frameCount - 1, Math.round(progress * (frameCount - 1)));
        const nextTime = frameIndex / sourceFrameRate;

        // Let each seek finish before starting another. Scroll events keep coalescing
        // into this RAF, so the completed seek is followed by the latest scroll frame.
        if (seekInFlight || media.seeking || media.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
        if (Math.round(media.currentTime * sourceFrameRate) === frameIndex) return;

        // Avoid seeking beyond buffered data; `progress` will retry when more bytes arrive.
        let targetIsBuffered = false;
        for (let index = 0; index < media.buffered.length; index += 1) {
          if (nextTime >= media.buffered.start(index) - 0.02 && nextTime <= media.buffered.end(index) + 0.02) {
            targetIsBuffered = true;
            break;
          }
        }
        if (!targetIsBuffered) return;

        seekInFlight = true;
        try {
          media.currentTime = nextTime;
        } catch {
          seekInFlight = false;
        }
      });
    };
    const handleSeeked = () => { seekInFlight = false; updateVideoFrame(); };

    window.addEventListener('scroll', updateVideoFrame, { passive: true });
    window.addEventListener('resize', updateVideoFrame, { passive: true });
    video.addEventListener('loadedmetadata', updateVideoFrame);
    video.addEventListener('loadeddata', updateVideoFrame);
    video.addEventListener('canplay', updateVideoFrame);
    video.addEventListener('progress', updateVideoFrame);
    video.addEventListener('seeked', handleSeeked);
    updateVideoFrame();
    return () => {
      window.removeEventListener('scroll', updateVideoFrame);
      window.removeEventListener('resize', updateVideoFrame);
      video.removeEventListener('loadedmetadata', updateVideoFrame);
      video.removeEventListener('loadeddata', updateVideoFrame);
      video.removeEventListener('canplay', updateVideoFrame);
      video.removeEventListener('progress', updateVideoFrame);
      video.removeEventListener('seeked', handleSeeked);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion, videoUnavailable]);

  return <section className={`architecture-story ${className} ${reducedMotion ? 'motion-reduced' : ''}`} ref={sectionRef} aria-label={t('landingTitle')}>
    <div className="architecture-track">
      <div className="architecture-stage" ref={stageRef}>
        {!videoUnavailable && <video
          ref={videoRef}
          className="architecture-video"
          src={videoPath}
          poster={posterPath}
          preload="auto"
          muted
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          onError={() => setVideoUnavailable(true)}
        />}
        {videoUnavailable && <img className="architecture-poster" src={posterPath} alt="" />}
        <div className="architecture-shade" aria-hidden="true" />
        <div className="architecture-copy">
          <span className="architecture-kicker">{t('app')}</span>
          <h1>{t('landingTitle')}</h1>
          <p>{t('landingSubtitle')}</p>
          {videoUnavailable && <small className="architecture-fallback-note">{t('architectureVideoUnavailable')}</small>}
        </div>
        <div className="architecture-scroll-hint"><span className="scroll-line" aria-hidden="true"/><span>{t('landingScroll')}</span></div>
      </div>
    </div>
  </section>;
}
