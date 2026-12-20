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
    frame.src = './organs/index.html?embed=1&live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0') + '&m=' + encodeURIComponent(key);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:45;background:#05090d';
    document.body.appendChild(frame);
  };
})();
/* Vessel fallback: a structure with no dedicated model opens the regional vessel atlas. */
(() => {
  const RULES = [
    [/dural sinus|sagittal sinus|transverse sinus|cavernous sinus/i, 'vasc_dural_sinuses'],
    [/^(?=.*(artery|arteries|arteriole|vein|veins|venous|vessel|bundle|plexus|nodes?)).*(femoral|brachial|radial|ulnar|popliteal|tibial|fibular|sural|palmar|saphenous|axillary|profunda|dorsalis pedis)/i, 'vasc_limbs'],
    [/^(?=.*(artery|arteries|arteriole|vein|veins|venous|vessel|plexus|nodes?)).*(colic|ileal|jejunal|mesenteric|gastric|splenic|hepatic|renal|iliac|gonadal|uterine|appendicular|vena cava|lymph)/i, 'vasc_abdomen_pelvis'],
    [/^(?=.*(artery|arteries|arteriole|vein|veins|venous|vessel|trunk|aorta|vena cava|azygos|intercostal|plexus)).*(aorta|aortic|pulmonary|vena cava|intercostal|azygos|internal thoracic|subclavian|jugular|carotid)/i, 'vasc_thorax']
  ];
  if (typeof window.openDV !== 'function') return;
  const open = window.openDV;
  let frame = null;
  const close = () => { if (frame) { frame.remove(); frame = null; } };
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'organs:close') close();
  });
  const norm = (s) => String(s || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/s$/, '');
  window.openDV = (mesh, live) => {
    const name = (mesh && mesh.userData && mesh.userData.name) || '';
    const known = Object.keys(window.GLB_NAME_MAP || {}).some((k) => norm(k) === norm(name));
    if (known) return open(mesh, live);
    const rule = RULES.find((r) => r[0].test(name));
    const gate = window.AtlasGlbGate;
    if (!rule || (gate && typeof gate.allows === 'function' && !gate.allows(name))) return open(mesh, live);
    close();
    frame = document.createElement('iframe');
    frame.id = 'vasc-view';
    frame.title = name;
    frame.src = './organs/index.html?embed=1&m=' + encodeURIComponent(rule[1]);
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:47;background:#05090d';
    document.body.appendChild(frame);
  };
})();
