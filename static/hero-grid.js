(() => {
  const hero = document.querySelector('.sc-hero');
  const canvas = hero.querySelector('.sc-hero__grid');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  let raf = 0, width = 0, height = 0, point = null, last = 0;
  const active = () => !document.hidden && !motion.matches && pointer.matches && !hero.hidden;
  function resize() {
    const box = hero.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
    width = box.width; height = box.height;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function clear() { if (raf) cancelAnimationFrame(raf); raf = 0; point = null; ctx.clearRect(0, 0, width, height); }
  function draw(now) {
    raf = 0;
    if (!active() || !point) { clear(); return; }
    const age = now - last;
    ctx.clearRect(0, 0, width, height);
    if (age > 1000) { point = null; return; }
    const fade = Math.max(0, 1 - age / 1000), radius = age * .16;
    const step = 32, extent = 210;
    for (let y = Math.max(0, Math.floor((point.y - extent) / step) * step); y < Math.min(height, point.y + extent); y += step) {
      for (let x = Math.max(0, Math.floor((point.x - extent) / step) * step); x < Math.min(width, point.x + extent); x += step) {
        const distance = Math.hypot(x + 16 - point.x, y + 16 - point.y);
        const glow = Math.max(0, 1 - distance / 150) * .15;
        const ripple = Math.max(0, 1 - Math.abs(distance - radius) / 24) * .09;
        const alpha = (glow + ripple) * fade;
        if (alpha > .004) { ctx.fillStyle = `rgba(37, 105, 65, ${alpha})`; ctx.fillRect(x + 3, y + 3, 26, 26); }
      }
    }
    raf = requestAnimationFrame(draw);
  }
  function move(event) {
    if (!active() || event.pointerType === 'touch') return;
    const box = hero.getBoundingClientRect();
    point = { x: event.clientX - box.left, y: event.clientY - box.top };
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(draw);
  }
  const onResize = () => { clear(); resize(); };
  const onVisibility = () => { if (!active()) clear(); };
  const observer = new ResizeObserver(onResize);
  observer.observe(hero);
  hero.addEventListener('pointermove', move, { passive: true });
  hero.addEventListener('pointerleave', clear);
  document.addEventListener('visibilitychange', onVisibility);
  motion.addEventListener('change', onVisibility);
  pointer.addEventListener('change', onVisibility);
  window.addEventListener('pagehide', event => {
    clear();
    if (event.persisted) return;
    observer.disconnect(); hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', clear);
    document.removeEventListener('visibilitychange', onVisibility); motion.removeEventListener('change', onVisibility); pointer.removeEventListener('change', onVisibility);
  });
  resize();
})();
