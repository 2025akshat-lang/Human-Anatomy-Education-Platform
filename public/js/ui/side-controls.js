(() => {
  const VIEW = /^(external|cross-?section|exploded|microscopic|functional|transparent|tunics|bright|dim|eye:|cornea layers|retina layers|lens fibres|lens fibers|iris muscles|open cutaway|open inside|theory|tests?|labels?|layers? view)/i;
  const SKIP = /^(layers?|view|front|side|back|top|bottom|reset)$/i;
  const st = document.createElement('style');
  st.textContent =
    '#side-actions{position:fixed;left:8px;top:50%;transform:translateY(-50%);display:none;' +
    'flex-direction:column;gap:6px;max-height:72vh;overflow-y:auto;z-index:36;padding:2px;scrollbar-width:none}' +
    '#side-actions.show{display:flex}' +
    '#side-actions::-webkit-scrollbar{display:none}' +
    '#side-actions button{width:46px;height:46px;min-width:46px;min-height:46px;padding:0;margin:0;' +
    'border-radius:12px;display:flex;align-items:center;justify-content:center;' +
    'background:rgba(8,18,26,.92);border:1px solid #1d3b4d;color:#7fe0f0}' +
    '#side-actions button.on{color:#ff8a80;border-color:#ff8a80;background:rgba(255,138,128,.12)}' +
    '#side-actions svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;' +
    'stroke-linecap:round;stroke-linejoin:round;pointer-events:none}';
  document.head.appendChild(st);
  const P = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const ICONS = [
    [/^external/i, P('<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4v16"/>')],
    [/^cross/i, P('<path d="M4 8h16M4 16h16M8 4v16M16 4v16"/>')],
    [/^exploded/i, P('<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>')],
    [/^micro/i, P('<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>')],
    [/^functional/i, P('<path d="M3 12h4l2-6 3 12 2-6h7"/>')],
    [/^transparent/i, P('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>')],
    [/^tunics/i, P('<path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 17l8 4 8-4"/>')],
    [/^bright|^dim/i, P('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>')],
    [/^eye:/i, P('<circle cx="12" cy="12" r="3"/><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/>')],
    [/^cornea layers/i, P('<path d="M4 12a8 8 0 0 1 16 0"/><path d="M4 12a8 8 0 0 0 16 0"/>')],
    [/^retina layers/i, P('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>')],
    [/^lens/i, P('<ellipse cx="12" cy="12" rx="5" ry="7"/>')],
    [/^iris/i, P('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>')],
    [/^open/i, P('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>')],
    [/^theory|^tests?/i, P('<path d="M4 5h16M4 12h10M4 19h7"/><circle cx="18" cy="16" r="3"/>')],
    [/^labels?/i, P('<path d="M20 12l-8 8-8-8 8-8h8v8z"/><circle cx="15" cy="9" r="1.4"/>')]
  ];
  const icon = (t) => { const h = ICONS.find((i) => i[0].test(t)); return h ? h[1] : P('<text x="12" y="17" text-anchor="middle" font-size="12" fill="currentColor" stroke="none">' + (t || '?').trim().charAt(0).toUpperCase() + '</text>'); };
  const detailOpen = () => {
    const dv = document.getElementById('dv');
    if (!dv) return false;
    const cs = getComputedStyle(dv);
    return dv.classList.contains('open') && cs.display !== 'none' && cs.visibility !== 'hidden';
  };
  let uid = 0;
  const sync = () => {
    const dl = document.getElementById('dl'), dn = document.getElementById('dn');
    let bar = document.getElementById('side-actions');
    if (!bar) { bar = document.createElement('div'); bar.id = 'side-actions'; document.body.appendChild(bar); }
    const all = [...(dl ? dl.querySelectorAll('button') : []), ...(dn ? dn.querySelectorAll('button') : [])];
    if (!all.length || !detailOpen()) {
      bar.classList.remove('show'); bar.dataset.sig = '';
      all.forEach((b) => { if (b.style.display === 'none') b.style.display = ''; });
      return;
    }
    const want = [];
    all.forEach((b) => {
      const label = (b.getAttribute('aria-label') || b.textContent || '').trim();
      if (!label || SKIP.test(label) || !VIEW.test(label)) { if (b.style.display === 'none') b.style.display = ''; return; }
      if (!b.dataset.sideId) b.dataset.sideId = String(++uid);
      want.push({ b, label, id: b.dataset.sideId, on: b.classList.contains('on') });
      b.style.display = 'none';
    });
    if (!want.length) { bar.classList.remove('show'); bar.dataset.sig = ''; bar.innerHTML = ''; return; }
    bar.classList.add('show');
    const sig = want.map((w) => w.id + ':' + w.label + ':' + (w.on ? 1 : 0)).join('|');
    if (bar.dataset.sig === sig) return;
    bar.dataset.sig = sig;
    bar.innerHTML = '';
    want.forEach((w) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.setAttribute('aria-label', w.label);
      c.setAttribute('title', w.label);
      if (w.on) c.classList.add('on');
      c.innerHTML = icon(w.label);
      c.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        try { w.b.click(); } catch (err) {}
        if (typeof w.b.onclick === 'function') { try { w.b.onclick.call(w.b, e); } catch (err) {} }
      });
      bar.appendChild(c);
    });
  };
  setInterval(sync, 600);
})();
