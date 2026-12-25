(() => {
  // "Scan slices" chip in the detail view. It opens our own page (sections/scan-slices.html).
  // If the tapped structure is one of the labelled structures in the scan (liver, kidney, ...), the page opens on its slice.
  // It is shown only when scan data has been installed (public/data/slices/manifest.json).
  // No link leaves the site.
  let hasScan = null, labels = {};

  const RULES = [
    [/\bliver\b/, 'liver'], [/\bspleen\b/, 'spleen'], [/\bkidney\b|renal (cortex|medulla|pyramid|pelvis)/, 'kidney'],
    [/stomach|pylorus|gastric (fundus|body|antrum)/, 'stomach'], [/pancrea/, 'pancreas'], [/gall ?bladder/, 'gallbladder'],
    [/\baorta\b|aortic arch/, 'aorta'], [/\blung/, 'lung'], [/o?esophag/, 'esophagus'], [/trachea/, 'trachea'],
    [/\bbladder\b/, 'urinary bladder'], [/\bcolon\b|large intestine|c(a)?ecum|sigmoid/, 'colon'],
    [/small (intestine|bowel)|jejunum|\bileum|duodenum/, 'small bowel']
  ];
  const labelFor = (name) => {
    const n = String(name || '').toLowerCase().replace(/superior/g, 'upper').replace(/inferior/g, 'lower');
    const rule = RULES.find((r) => r[0].test(n));
    if (!rule) return null;
    let c = Object.keys(labels).filter((id) => labels[id].toLowerCase().indexOf(rule[1]) === 0);
    ['left', 'right', 'upper', 'middle', 'lower'].forEach((w) => {
      const f = c.filter((id) => labels[id].toLowerCase().indexOf(w) > -1);
      if (new RegExp('\\b' + w + '\\b').test(n) && f.length) c = f;
    });
    return c.length ? c[0] : null;
  };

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

  const show = (name) => {
    const b = chip();
    const aim = () => {
      const id = labelFor(name);
      b.href = './sections/scan-slices.html' + (id ? '?s=' + id : '');
    };
    if (hasScan === null) {
      hasScan = false;
      fetch('./data/slices/manifest.json', { cache: 'no-cache' })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((m) => { labels = m.labels || {}; hasScan = true; aim(); b.hidden = false; })
        .catch(() => { hasScan = false; });
    } else { aim(); b.hidden = !hasScan; }
  };

  const hide = () => { const e = document.getElementById('scanlink'); if (e) e.hidden = true; };
  window.addEventListener('message', (e) => { if (e.data && e.data.type === 'organs:close') setTimeout(hide, 0); });
  const prevClose = window.closeDetailView;
  if (typeof prevClose === 'function') {
    window.closeDetailView = function () { hide(); return prevClose.apply(this, arguments); };
  }

  const prev = window.openDV;
  if (typeof prev !== 'function') return;
  window.openDV = function (mesh) {
    const result = prev.apply(this, arguments);
    try { show(mesh && mesh.userData && mesh.userData.name); } catch (e) { /* never block the detail view */ }
    return result;
  };
})();
