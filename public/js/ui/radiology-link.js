(() => {
  // "Scan slices" chip inside the Systems/Layers panel.
  // Opens our own page (sections/scan-slices.html) inside an overlay iframe (?embed=1).
  // If a structure with a labelled scan was tapped, it opens on its slice.
  // Shown only when scan data is installed (public/data/scans/list.json).
  let hasScan = null, scans = [], current = '', loaded = false;
  const waiting = [];
  const whenLoaded = (cb) => { if (loaded) cb(); else waiting.push(cb); };
  const flush = () => { loaded = true; while (waiting.length) { try { waiting.shift()(); } catch (e) { /* ignore */ } } };

  const RULES = [
    [/\bliver\b/, 'liver'], [/\bspleen\b/, 'spleen'],
    [/\bkidney\b|renal (cortex|medulla|pyramid|pelvis)/, 'kidney'],
    [/stomach|pylorus|gastric (fundus|body|antrum)/, 'stomach'],
    [/pancrea/, 'pancreas'], [/gall ?bladder/, 'gallbladder'],
    [/\baorta\b|aortic arch/, 'aorta'], [/\blung/, 'lung'],
    [/o?esophag/, 'esophagus'], [/trachea/, 'trachea'],
    [/\bbladder\b/, 'urinary bladder'],
    [/\bcolon\b|large intestine|c(a)?ecum|sigmoid/, 'colon'],
    [/small (intestine|bowel)|jejunum|\bileum|duodenum/, 'small bowel'],
    [/\bbrain\b|cerebr|cerebell|brainstem/, 'brain'],
    [/skull|cranium|cranial bone/, 'skull'], [/thyroid/, 'thyroid'],
    [/clavic/, 'clavicula'], [/vertebra/, 'vertebrae']
  ];

  const labelIn = (labels, n) => {
    const rule = RULES.find((r) => r[0].test(n));
    if (!rule) return null;
    let c = Object.keys(labels).filter((id) =>
      labels[id].toLowerCase().indexOf(rule[1]) === 0);
    ['left', 'right', 'upper', 'middle', 'lower'].forEach((w) => {
      const f = c.filter((id) => labels[id].toLowerCase().indexOf(w) > -1);
      if (new RegExp('\\b' + w + '\\b').test(n) && f.length) c = f;
    });
    if (rule[1] === 'vertebrae') {
      const m = /\bc([1-7])\b/.exec(n);
      c = m ? c.filter((id) => labels[id].toLowerCase().indexOf('c' + m[1]) > -1) : [];
    }
    return c.length ? c[0] : null;
  };

  // Returns the scan link for a structure that really has a labelled scan, otherwise null.
  const match = (name) => {
    const n = String(name || '').toLowerCase()
      .replace(/superior/g, 'upper').replace(/inferior/g, 'lower');
    for (const s of scans) {
      const id = labelIn(s.labels, n);
      if (id) return './sections/scan-slices.html?scan=' + encodeURIComponent(s.id) + '&s=' + id;
    }
    return null;
  };

  const target = (name) => {
    const n = String(name || '').toLowerCase()
      .replace(/superior/g, 'upper').replace(/inferior/g, 'lower');
    for (const s of scans) {
      const id = labelIn(s.labels, n);
      if (id) return './sections/scan-slices.html?scan=' +
        encodeURIComponent(s.id) + '&s=' + id;
    }
    // A structure was tapped but no scan has it: say so, do not show an unrelated scan.
    if (n.trim()) return './sections/scan-slices.html?ctx=' + encodeURIComponent(String(name).replace(/\s*\([^)]*\)\s*/g, ' ').trim());
    return './sections/scan-slices.html';
  };

  // Open the scan page on top of the viewer instead of navigating the viewer frame.
  // (Navigating it made the app shell think the 3D viewer was loading again and show
  // "Building anatomical scene", then "Viewer unavailable".)
  const closeScan = () => {
    const f = document.getElementById('scanframe');
    if (f) f.remove();
  };
  window.addEventListener('message', (e) => {
    if (e.origin === location.origin && e.data && e.data.type === 'scan:close') closeScan();
  });
  // The organ viewer (brain, heart, ...) asks if its organ has a scan and, if so, shows a Scan button.
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (e.origin !== location.origin || !d || !e.source) return;
    if (d.type === 'scan:query') {
      whenLoaded(() => e.source.postMessage({ type: 'scan:avail', name: d.name, ok: !!match(d.name) }, location.origin));
    } else if (d.type === 'scan:open') {
      whenLoaded(() => { const u = match(d.name); if (u) openScan(u); });
    }
  });
  const openScan = (url) => {
    closeScan();
    const f = document.createElement('iframe');
    f.id = 'scanframe';
    f.title = 'Scan slices';
    f.src = url + (url.indexOf('?') > -1 ? '&' : '?') + 'embed=1';
    f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:70;background:#050a0f';
    document.body.appendChild(f);
  };

  const findSystemsRow = () => {
    const skinBtn = document.querySelector('#layers-panel [data-l="skin"], [data-l="skin"]');
    if (skinBtn && skinBtn.parentElement) return skinBtn.parentElement;
    const panel = document.getElementById('layers-panel');
    if (panel) return panel.lastElementChild || panel;
    return null;
  };

  const chip = () => {
    let b = document.getElementById('scanlink');
    const row = findSystemsRow();
    if (!b) {
      b = document.createElement('a');
      b.id = 'scanlink';
      b.hidden = true;
      b.href = './sections/scan-slices.html';
      b.textContent = 'Scan slices';
      b.title = 'Scroll through an example CT or MRI scan';
      b.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;font:600 12px/1 system-ui,sans-serif;color:#ffd65a;text-decoration:none;border:1px solid #6b5a1e;border-radius:999px;padding:8px 12px;white-space:nowrap;background:#0b1a1fe6';
      b.addEventListener('click', (ev) => {
        ev.preventDefault();
        openScan(b.getAttribute('href'));
      });
    }
    if (row && b.parentElement !== row) {
      row.appendChild(b);
    }
    return b;
  };

  const aim = () => {
    const b = chip();
    b.href = target(current);
    if (hasScan !== null) b.hidden = !hasScan;
  };

  const loadScans = () => {
    if (hasScan !== null) { aim(); return; }
    hasScan = false;
    fetch('./data/scans/list.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((list) => Promise.all(list.map((x) =>
        fetch('./data/scans/' + x.id + '/manifest.json')
          .then((r) => r.json())
          .then((m) => ({ id: x.id, labels: m.labels || {} }))
          .catch(() => null))))
      .then((all) => {
        scans = all.filter(Boolean);
        hasScan = scans.length > 0;
        aim(); flush();
      })
      .catch(() => { hasScan = false; aim(); flush(); });
  };

  const show = (name) => {
    current = name || '';
    loadScans();
  };

  // Forget the tapped structure when the detail view closes, so the Layers button opens the scan list.
  const forget = () => { current = ''; if (hasScan !== null) aim(); };
  const prevClose = window.closeDetailView;
  if (typeof prevClose === 'function') {
    window.closeDetailView = function () { forget(); return prevClose.apply(this, arguments); };
  }
  window.addEventListener('message', (e) => { if (e.data && e.data.type === 'organs:close') setTimeout(forget, 0); });

  const prev = window.openDV;
  if (typeof prev === 'function') {
    window.openDV = function (mesh) {
      const result = prev.apply(this, arguments);
      try { show(mesh && mesh.userData && mesh.userData.name); }
      catch (e) { /* never block the detail view */ }
      return result;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadScans, { once: true });
  } else {
    loadScans();
  }
})();
