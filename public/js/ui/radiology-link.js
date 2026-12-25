(() => {
  // "Scan slices" chip in the detail view. It opens our own page (sections/scan-slices.html).
  // If the tapped structure is one of the labelled structures in the scan (liver, kidney, ...), the page opens on its slice.
  // It is shown only when scan data has been installed (public/data/scans/list.json).
  // No link leaves the site.
  let hasScan = null, scans = [], current = ''; // scans: [{ id, labels }]

  const RULES = [
    [/\bliver\b/, 'liver'], [/\bspleen\b/, 'spleen'], [/\bkidney\b|renal (cortex|medulla|pyramid|pelvis)/, 'kidney'],
    [/stomach|pylorus|gastric (fundus|body|antrum)/, 'stomach'], [/pancrea/, 'pancreas'], [/gall ?bladder/, 'gallbladder'],
    [/\baorta\b|aortic arch/, 'aorta'], [/\blung/, 'lung'], [/o?esophag/, 'esophagus'], [/trachea/, 'trachea'],
    [/\bbladder\b/, 'urinary bladder'], [/\bcolon\b|large intestine|c(a)?ecum|sigmoid/, 'colon'],
    [/small (intestine|bowel)|jejunum|\bileum|duodenum/, 'small bowel']
  ];
  const labelIn = (labels, n) => {
    const rule = RULES.find((r) => r[0].test(n));
    if (!rule) return null;
    let c = Object.keys(labels).filter((id) => labels[id].toLowerCase().indexOf(rule[1]) === 0);
    ['left', 'right', 'upper', 'middle', 'lower'].forEach((w) => {
      const f = c.filter((id) => labels[id].toLowerCase().indexOf(w) > -1);
      if (new RegExp('\\b' + w + '\\b').test(n) && f.length) c = f;
    });
    return c.length ? c[0] : null;
  };
  // First scan that has a matching labelled structure, else the first scan.
  const target = (name) => {
    const n = String(name || '').toLowerCase().replace(/superior/g, 'upper').replace(/inferior/g, 'lower');
    for (const s of scans) {
      const id = labelIn(s.labels, n);
      if (id) return './sections/scan-slices.html?scan=' + encodeURIComponent(s.id) + '&s=' + id;
    }
    return './sections/scan-slices.html';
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
    b.addEventListener('click', (ev) => { ev.preventDefault(); openScan(b.getAttribute('href')); });
    document.body.appendChild(b);
    const dv = document.getElementById('dv');
    if (dv && window.MutationObserver) {
      new MutationObserver(() => { if (!dv.classList.contains('open')) b.hidden = true; })
        .observe(dv, { attributes: true, attributeFilter: ['class'] });
    }
    return b;
  };

  // Open the scan page on top of the viewer instead of navigating the viewer frame.
  // (Navigating it made the app shell think the 3D viewer was loading again and show
  // "Building anatomical scene", then "Viewer unavailable".)
  const closeScan = () => { const f = document.getElementById('scanframe'); if (f) f.remove(); };
  window.addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.type === 'scan:close') closeScan(); });
  const openScan = (url) => {
    closeScan();
    const f = document.createElement('iframe');
    f.id = 'scanframe';
    f.title = 'Scan slices';
    f.src = url + (url.indexOf('?') > -1 ? '&' : '?') + 'embed=1';
    f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:70;background:#050a0f';
    document.body.appendChild(f);
  };

  const show = (name) => {
    const b = chip();
    current = name;
    const aim = () => { b.href = target(current); };
    if (hasScan === null) {
      hasScan = false;
      fetch('./data/scans/list.json', { cache: 'no-cache' })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((list) => Promise.all(list.map((x) =>
          fetch('./data/scans/' + x.id + '/manifest.json').then((r) => r.json())
            .then((m) => ({ id: x.id, labels: m.labels || {} })).catch(() => null))))
        .then((all) => {
          scans = all.filter(Boolean);
          hasScan = scans.length > 0;
          aim(); b.hidden = !hasScan;
        })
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
