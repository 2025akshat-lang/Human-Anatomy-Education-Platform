(() => {
  // Adds a small "Real scans" link to the detail view title bar.
  // It only opens a Radiopaedia search page in a new tab. No Radiopaedia images or text are copied.
  const clean = (n) => String(n || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/^(left|right)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  const link = () => {
    let a = document.getElementById('radlink');
    if (a) return a;
    a = document.createElement('a');
    a.id = 'radlink';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.hidden = true;
    a.textContent = 'Real scans \u2197';
    a.title = 'Opens a Radiopaedia search in a new tab. Real patient CT and MRI examples, credited to their authors.';
    // Fixed to the page so it also shows above the 3D model frames (z-index 45).
    a.style.cssText = 'position:fixed;right:12px;top:calc(env(safe-area-inset-top,0px) + 72px);z-index:60;font:600 11px/1 system-ui,sans-serif;color:#9fe3d3;text-decoration:none;border:1px solid #2c5a52;border-radius:12px;padding:7px 10px;white-space:nowrap;background:#0b1a1fe6';
    document.body.appendChild(a);
    const dv = document.getElementById('dv');
    if (dv && window.MutationObserver) {
      new MutationObserver(() => { if (!dv.classList.contains('open')) a.hidden = true; })
        .observe(dv, { attributes: true, attributeFilter: ['class'] });
    }
    return a;
  };


  // "Scan slices" chip: shown only if scan data has been installed (public/data/slices/manifest.json).
  let hasScan = null;
  const scanChip = () => {
    let b = document.getElementById('scanlink');
    if (b) return b;
    b = document.createElement('a');
    b.id = 'scanlink';
    b.hidden = true;
    b.href = './sections/scan-slices.html';
    b.textContent = 'Scan slices';
    b.title = 'Scroll through an example CT or MRI scan';
    b.style.cssText = 'position:fixed;right:12px;top:calc(env(safe-area-inset-top,0px) + 108px);z-index:60;font:600 11px/1 system-ui,sans-serif;color:#ffd65a;text-decoration:none;border:1px solid #6b5a1e;border-radius:12px;padding:7px 10px;white-space:nowrap;background:#0b1a1fe6';
    document.body.appendChild(b);
    const dv = document.getElementById('dv');
    if (dv && window.MutationObserver) {
      new MutationObserver(() => { if (!dv.classList.contains('open')) b.hidden = true; })
        .observe(dv, { attributes: true, attributeFilter: ['class'] });
    }
    return b;
  };
  const showScan = () => {
    const b = scanChip();
    if (hasScan === null) {
      hasScan = false;
      fetch('./data/slices/manifest.json', { cache: 'no-cache' })
        .then((r) => { hasScan = r.ok; b.hidden = !hasScan; })
        .catch(() => { hasScan = false; });
    } else b.hidden = !hasScan;
  };

  const hideChips = () => {
    ['radlink', 'scanlink'].forEach((id) => { const e = document.getElementById(id); if (e) e.hidden = true; });
  };
  window.addEventListener('message', (e) => { if (e.data && e.data.type === 'organs:close') setTimeout(hideChips, 0); });
  const prevClose = window.closeDetailView;
  if (typeof prevClose === 'function') {
    window.closeDetailView = function () { hideChips(); return prevClose.apply(this, arguments); };
  }

  const prev = window.openDV;
  if (typeof prev !== 'function') return;
  window.openDV = function (mesh, live) {
    const result = prev.apply(this, arguments);
    try {
      const name = clean(mesh && mesh.userData && mesh.userData.name);
      showScan();
      const a = link();
      if (a && name) {
        a.href = 'https://radiopaedia.org/search?lang=us&scope=all&q=' + encodeURIComponent(name);
        a.hidden = false;
      } else if (a) {
        a.hidden = true;
      }
    } catch (e) { /* never block the detail view */ }
    return result;
  };
})();
