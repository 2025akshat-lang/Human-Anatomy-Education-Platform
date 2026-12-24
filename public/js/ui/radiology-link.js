(() => {
  // "Scan slices" chip in the detail view. It opens our own page (sections/scan-slices.html).
  // It is shown only when scan data has been installed (public/data/slices/manifest.json).
  // No link leaves the site.
  let hasScan = null;

  const chip = () => {
    let b = document.getElementById('scanlink');
    if (b) return b;
    b = document.createElement('a');
    b.id = 'scanlink';
    b.hidden = true;
    b.href = './sections/scan-slices.html';
    b.textContent = 'Scan slices';
    b.title = 'Scroll through an example CT or MRI scan';
    b.style.cssText = 'position:fixed;right:12px;top:calc(env(safe-area-inset-top,0px) + 72px);z-index:60;font:600 11px/1 system-ui,sans-serif;color:#ffd65a;text-decoration:none;border:1px solid #6b5a1e;border-radius:12px;padding:7px 10px;white-space:nowrap;background:#0b1a1fe6';
    document.body.appendChild(b);
    const dv = document.getElementById('dv');
    if (dv && window.MutationObserver) {
      new MutationObserver(() => { if (!dv.classList.contains('open')) b.hidden = true; })
        .observe(dv, { attributes: true, attributeFilter: ['class'] });
    }
    return b;
  };

  const show = () => {
    const b = chip();
    if (hasScan === null) {
      hasScan = false;
      fetch('./data/slices/manifest.json', { cache: 'no-cache' })
        .then((r) => { hasScan = r.ok; b.hidden = !hasScan; })
        .catch(() => { hasScan = false; });
    } else b.hidden = !hasScan;
  };

  const hide = () => { const e = document.getElementById('scanlink'); if (e) e.hidden = true; };
  window.addEventListener('message', (e) => { if (e.data && e.data.type === 'organs:close') setTimeout(hide, 0); });
  const prevClose = window.closeDetailView;
  if (typeof prevClose === 'function') {
    window.closeDetailView = function () { hide(); return prevClose.apply(this, arguments); };
  }

  const prev = window.openDV;
  if (typeof prev !== 'function') return;
  window.openDV = function () {
    const result = prev.apply(this, arguments);
    try { show(); } catch (e) { /* never block the detail view */ }
    return result;
  };
})();
