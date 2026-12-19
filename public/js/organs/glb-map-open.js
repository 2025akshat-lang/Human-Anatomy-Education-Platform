(() => {
  if (typeof window.openDV !== 'function') return;
  let frame = null;
  const remove = () => { if (frame) { frame.remove(); frame = null; } };
  const norm = s => String(s || '').toLowerCase()
    .replace(/\((left|right)\)/g, '').replace(/\b(left|right)\b/g, '')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/s$/, '');
  const build = () => {
    const byNorm = new Map();
    for (const k in (window.GLB_NAME_MAP || {})) byNorm.set(norm(k), window.GLB_NAME_MAP[k]);
    return byNorm;
  };
  let byNorm = build();
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'organs:close') remove();
  });
  const open = window.openDV;
  window.openDV = (mesh, live) => {
    if (!byNorm.size) byNorm = build();
    const name = (mesh && mesh.userData && mesh.userData.name) || '';
    const key = byNorm.get(norm(name));
    const gate = window.AtlasGlbGate;
    if (!key || (gate && typeof gate.allows === 'function' && !gate.allows(name))) return open(mesh, live);
    remove();
    frame = document.createElement('iframe');
    frame.id = 'glb-map-view';
    frame.title = '3D model';
    frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(key);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:45;background:#05090d';
    document.body.appendChild(frame);
  };
})();
