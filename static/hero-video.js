(() => {
  const visual = document.querySelector('.sc-hero__visual');
  const video = visual.querySelector('video');
  const dark = visual.querySelector('.sc-visual__dark');
  const lit = visual.querySelector('.sc-visual__lit');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  let finished = false;
  let frame = 0;
  let x = 0, y = 0;
  const ready = image => image.complete && image.naturalWidth > 0;
  const revealReady = () => ready(dark) && ready(lit);
  const finish = () => {
    finished = true;
    video.classList.remove('is-playing');
    if (!motion.matches && pointer.matches && revealReady()) visual.classList.add('is-dark');
  };
  const sync = () => {
    visual.classList.remove('is-dark', 'is-revealing');
    if (motion.matches || !pointer.matches) {
      video.pause();
      video.classList.remove('is-playing');
    } else if (finished) {
      if (revealReady()) visual.classList.add('is-dark');
    } else {
      if (!video.src) video.src = '/static/vidhana-soudha.mp4';
      video.play().catch(finish);
    }
  };
  video.addEventListener('playing', () => video.classList.add('is-playing'));
  video.addEventListener('ended', finish);
  video.addEventListener('error', finish);
  visual.addEventListener('pointermove', event => {
    if (!finished || !visual.classList.contains('is-dark') || event.pointerType === 'touch') return;
    const rect = visual.getBoundingClientRect();
    x = event.clientX - rect.left; y = event.clientY - rect.top;
    if (!frame) frame = requestAnimationFrame(() => {
      visual.style.setProperty('--reveal-x', `${x}px`);
      visual.style.setProperty('--reveal-y', `${y}px`);
      visual.classList.add('is-revealing');
      frame = 0;
    });
  });
  visual.addEventListener('pointerleave', () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    visual.classList.remove('is-revealing');
  });
  dark.addEventListener('error', () => visual.classList.remove('is-dark', 'is-revealing'));
  lit.addEventListener('error', () => visual.classList.remove('is-dark', 'is-revealing'));
  motion.addEventListener('change', sync);
  pointer.addEventListener('change', sync);
  sync();
})();
