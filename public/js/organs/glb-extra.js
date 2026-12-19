(() => {
  const P = window.GLB_PARENTS || {};
  if (!P.REGION && !P.GENERIC) return;
  let panel = null, frame = null;
  const pretty = (k) => k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const closeFrame = () => { if (frame) { frame.remove(); frame = null; } };
  const openModel = (k) => {
    closeFrame();
    frame = document.createElement('iframe');
    frame.title = pretty(k);
    frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(k);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:47;background:#05090d';
    document.body.appendChild(frame);
  };
  window.addEventListener('message', (e) => { if (e.data && e.data.type === 'organs:close') closeFrame(); });
  const closePanel = () => { if (panel) { panel.remove(); panel = null; } };
  const showPanel = (bucket) => {
    closePanel();
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 70px);max-height:55vh;overflow:auto;z-index:48;background:rgba(8,16,22,.97);border:1px solid rgba(107,200,194,.45);border-radius:12px;padding:10px;color:#fff;font:12px/1.35 system-ui,sans-serif';
    const head = document.createElement('div');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-weight:700';
    head.textContent = bucket === 'REGION' ? 'Vessels and regions' : 'Molecular and cellular';
    const x = document.createElement('button');
    x.type = 'button'; x.textContent = '\u2715'; x.setAttribute('aria-label', 'Close');
    x.style.cssText = 'border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;border-radius:8px;min-width:32px;min-height:28px';
    x.onclick = closePanel;
    head.appendChild(x);
    const grid = document.createElement('div');
    grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
    (P[bucket] || []).forEach((k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = pretty(k);
      b.style.cssText = 'border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;border-radius:8px;padding:6px 9px;font:600 11px system-ui,sans-serif';
      b.onclick = () => { closePanel(); openModel(k); };
      grid.appendChild(b);
    });
    panel.append(head, grid);
    document.body.appendChild(panel);
  };
  const addButtons = () => {
    const dl = document.getElementById('dl');
    if (!dl || dl.querySelector('[data-extra]')) return;
    [['REGION', 'Vessels (' + (P.REGION || []).length + ')'], ['GENERIC', 'Molecular (' + (P.GENERIC || []).length + ')']].forEach(([bucket, label]) => {
      if (!(P[bucket] || []).length) return;
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('data-extra', bucket); b.textContent = label;
      b.onclick = (ev) => { ev.stopPropagation(); showPanel(bucket); };
      dl.appendChild(b);
    });
  };
  setInterval(addButtons, 900);
})();
