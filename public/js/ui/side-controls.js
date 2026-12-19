(() => {
  const KEEP = /^(layers?|view|front|side|back|top|bottom|reset|\+|\u2212|-|fullscreen|fit)$/i;
  const st = document.createElement('style');
  st.textContent =
    '#side-actions{position:fixed;left:8px;top:calc(env(safe-area-inset-top,0px) + 120px);transform:none;bottom:auto;display:none;' +
    'flex-direction:column;gap:6px;max-height:calc(100vh - 220px);overflow-y:auto;z-index:36;padding:2px;scrollbar-width:none}' +
    '#side-actions.show{display:flex}' +
    '#side-actions::-webkit-scrollbar{display:none}' +
    '#side-actions button{width:46px;height:46px;min-width:46px;min-height:46px;padding:0;margin:0;' +
    'border-radius:12px;display:flex;align-items:center;justify-content:center;' +
    'background:rgba(8,18,26,.92);border:1px solid #1d3b4d;color:#7fe0f0}' +
    '#side-actions button.on{color:#ff8a80;border-color:#ff8a80;background:rgba(255,138,128,.12)}' +
    '#side-actions button.toggle{color:#ffe36a;border-color:#ffe36a}' +
    '#side-actions svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;' +
    'stroke-linecap:round;stroke-linejoin:round;pointer-events:none}' +
    '#side-actions.min button:not(.toggle){display:none}';
  document.head.appendChild(st);
  const P = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const I = {
    ext: P('<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4v16"/>'),
    cross: P('<path d="M4 8h16M4 16h16M8 4v16M16 4v16"/>'),
    expl: P('<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>'),
    micro: P('<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>'),
    func: P('<path d="M3 12h4l2-6 3 12 2-6h7"/>'),
    tr: P('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>'),
    tun: P('<path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 17l8 4 8-4"/>'),
    light: P('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
    eye: P('<circle cx="12" cy="12" r="3"/><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/>'),
    open: P('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>'),
    theory: P('<path d="M4 5h16M4 12h10M4 19h7"/><circle cx="18" cy="16" r="3"/>'),
    label: P('<path d="M20 12l-8 8-8-8 8-8h8v8z"/><circle cx="15" cy="9" r="1.4"/>'),
    flow: P('<path d="M3 12h4l2-6 3 12 2-6h7"/>'),
    bone: P('<path d="M7 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0 4h10a2.5 2.5 0 1 0 0-4 2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0-5z"/>'),
    muscle: P('<path d="M4 9h16M4 15h16"/><path d="M8 6v12M16 6v12"/>'),
    nerve: P('<circle cx="6" cy="12" r="2.5"/><path d="M9 12h6"/><path d="M17 9l4 3-4 3"/>'),
    vessel: P('<path d="M6 3v18M18 3v18"/><path d="M6 9c4 0 4 6 12 6"/>'),
    chev: P('<path d="M15 6l-6 6 6 6"/>')
  };
  const icon = (t) => {
    if (/^external/i.test(t)) return I.ext;
    if (/^cross/i.test(t)) return I.cross;
    if (/^explod/i.test(t)) return I.expl;
    if (/^micro/i.test(t)) return I.micro;
    if (/^functional|^live/i.test(t)) return I.func;
    if (/^transparent/i.test(t)) return I.tr;
    if (/^tunic/i.test(t)) return I.tun;
    if (/^bright|^dim/i.test(t)) return I.light;
    if (/^eye:/i.test(t)) return I.eye;
    if (/^open/i.test(t)) return I.open;
    if (/^theory|^test/i.test(t)) return I.theory;
    if (/^label/i.test(t)) return I.label;
    if (/flow/i.test(t)) return I.flow;
    if (/bone|skelet/i.test(t)) return I.bone;
    if (/muscle|sarcom/i.test(t)) return I.muscle;
    if (/nerve|neuron|axon/i.test(t)) return I.nerve;
    if (/artery|arteriole|vein|vessel/i.test(t)) return I.vessel;
    return P('<text x="12" y="17" text-anchor="middle" font-size="11" fill="currentColor" stroke="none">' + (t || '?').trim().charAt(0).toUpperCase() + '</text>');
  };
  const detailOpen = () => {
    const dv = document.getElementById('dv');
    if (!dv) return false;
    const cs = getComputedStyle(dv);
    return dv.classList.contains('open') && cs.display !== 'none' && cs.visibility !== 'hidden';
  };
  let uid = 0, min = localStorage.getItem('sideMin') !== '0';
  const sync = () => {
    const dl = document.getElementById('dl'), dn = document.getElementById('dn');
    let bar = document.getElementById('side-actions');
    if (!bar) { bar = document.createElement('div'); bar.id = 'side-actions'; document.body.appendChild(bar); }
    const all = [...(dl ? dl.querySelectorAll('button') : []), ...(dn ? dn.querySelectorAll('button') : [])];
    if (!all.length || !detailOpen()) {
      bar.classList.remove('show');
      bar.dataset.sig = '';
      all.forEach((b) => { if (b.dataset.sideHidden) { b.style.display = ''; delete b.dataset.sideHidden; } });
      return;
    }
    const want = [];
    all.forEach((b) => {
      const label = (b.getAttribute('aria-label') || b.textContent || '').trim();
      if (!label || KEEP.test(label)) { if (b.dataset.sideHidden) { b.style.display = ''; delete b.dataset.sideHidden; } return; }
      if (!b.dataset.sideId) b.dataset.sideId = String(++uid);
      want.push({ b, label, id: b.dataset.sideId, on: b.classList.contains('on') });
      b.style.display = 'none';
      b.dataset.sideHidden = '1';
    });
    if (!want.length) { bar.classList.remove('show'); bar.dataset.sig = ''; bar.innerHTML = ''; return; }
    bar.classList.add('show');
    bar.classList.toggle('min', min);
    const sig = want.map((w) => w.id + ':' + w.label + ':' + (w.on ? 1 : 0)).join('|') + '|' + (min ? 'm' : 'o');
    if (bar.dataset.sig === sig) return;
    bar.dataset.sig = sig;
    bar.innerHTML = '';
    const tg = document.createElement('button');
    tg.type = 'button';
    tg.className = 'toggle';
    tg.setAttribute('aria-label', min ? 'Show all buttons' : 'Hide buttons');
    tg.innerHTML = min ? P('<path d="M9 6l6 6-6 6"/>') : I.chev;
    tg.onclick = (e) => { e.stopPropagation(); min = !min; localStorage.setItem('sideMin', min ? '1' : '0'); bar.dataset.sig = ''; sync(); };
    bar.appendChild(tg);
    if (min) return;
    want.forEach((w) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.setAttribute('aria-label', w.label);
      c.setAttribute('title', w.label);
      if (w.on) c.classList.add('on');
      c.innerHTML = icon(w.label);
      c.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); try { w.b.click(); } catch (err) {} });
      bar.appendChild(c);
    });
  };
  setInterval(sync, 600);
})();
