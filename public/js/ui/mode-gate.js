(() => {
  const live = new URLSearchParams(location.search).get('live');
  if (live === '1') return;
  /* 1) simulation controls छिपाएं */
  const HIDE = ['modes', 'cycle', 'tools'];
  const hideAll = () => {
    HIDE.forEach((id) => { const el = document.getElementById(id); if (el) el.style.display = 'none'; });
    document.querySelectorAll('button, [role="button"], .tab, .chip').forEach((b) => {
      const t = (b.textContent || '').trim();
      if (/^(journey|discharge|period flow|pause|play|resume)$/i.test(t)) b.style.display = 'none';
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hideAll);
  else hideAll();
  setInterval(hideAll, 800);
  /* 2) render loop को 12 fps पर सीमित करें (4D light, 5D full) */
  const raf = window.requestAnimationFrame.bind(window);
  const MIN = 80;               /* ~12 fps */
  let last = 0;
  window.requestAnimationFrame = (cb) => raf((t) => {
    const wait = MIN - (t - last);
    if (wait <= 0) { last = t; cb(t); }
    else setTimeout(() => { last = performance.now(); cb(last); }, wait);
  });
})();
