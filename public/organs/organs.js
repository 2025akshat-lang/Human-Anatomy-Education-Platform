/* Standalone viewer for the GLB models: kidney, gallbladder, femur and single bones. three.js r128, no external loaders. */
(function () {
  'use strict';
  var T = window.THREE, $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search), key = q.get('m') || 'kidney', cfg, isBone = false;
  var base = function (n) { return (n || '').replace(/_b$/, '').replace(/_\d+$/, ''); };

  if (key === 'bone') {
    var f = (q.get('b') || '').replace(/[^a-z_]/g, ''), bd = window.BONE_DATA[f];
    if (!bd) { $('msg').textContent = 'Model not found.'; return; }
    isBone = true;
    cfg = { title: bd[0], model: 'models/bones/' + f + '.glb', flip: false, dir: [0, 0.05, 1], order: [f], parts: {} };
    cfg.parts[f] = [bd[0], bd[1] + '. ' + bd[2]];
  } else {
    cfg = window.ORGAN_DATA[key];
    if (!cfg) { $('msg').textContent = 'Model not found.'; return; }
  }
  $('title').textContent = cfg.title;
  $('path').textContent = 'BODY / ' + cfg.title.toUpperCase() + ' / 3D MODEL';
  document.title = cfg.title + ' - 3D model';

  /* ---- renderer, scene, camera ---- */
  var stage = $('stage'), R = new T.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  R.outputEncoding = T.sRGBEncoding;
  stage.appendChild(R.domElement);
  var S = new T.Scene(), C = new T.PerspectiveCamera(34, 1, 0.1, 100);
  var hemi = new T.HemisphereLight(0xffffff, 0x8a8574, 0.75); S.add(hemi);
  var key1 = new T.DirectionalLight(0xfff6ea, 0.95); key1.position.set(-1, 1.2, -1.4); S.add(key1);
  var fill = new T.DirectionalLight(0xe8eeff, 0.3); fill.position.set(1.4, 0.3, -0.6); S.add(fill);
  var rim = new T.DirectionalLight(0xffffff, 0.25); rim.position.set(0.4, -0.7, 1.2); S.add(rim);

  /* Soft studio reflections (generated in code, no download). Gives the surfaces a
     glossy, wet look. If the device cannot build it, the plain lights above are used. */
  try {
    var pm = new T.PMREMGenerator(R), es = new T.Scene();
    var dg = new T.SphereGeometry(10, 32, 16), cols = [], pa = dg.attributes.position, lo = new T.Color(0x1a1714), mid = new T.Color(0x434a50), hi = new T.Color(0x6c7479), cc = new T.Color();
    for (var i = 0; i < pa.count; i++) {
      var h = pa.getY(i) / 10 * 0.5 + 0.5;
      if (h < 0.5) cc.copy(lo).lerp(mid, h / 0.5); else cc.copy(mid).lerp(hi, (h - 0.5) / 0.5);
      cols.push(cc.r, cc.g, cc.b);
    }
    dg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    var dome = new T.Mesh(dg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }));
    es.add(dome);
    [[-6, 6, -7, 3.2, 2.2], [7, 2, 3, 1.8, 1.4]].forEach(function (b) {
      var pl = new T.Mesh(new T.PlaneGeometry(b[3] * 2, b[4] * 2), new T.MeshBasicMaterial({ side: T.DoubleSide }));
      pl.material.color.setScalar(3); pl.position.set(b[0], b[1], b[2]); pl.lookAt(0, 0, 0); es.add(pl);
    });
    S.environment = pm.fromScene(es, 0.04).texture;
    hemi.intensity = 0.4; key1.intensity = 0.7;
    pm.dispose();
  } catch (e) { S.environment = null; }

  var root = null, groups = {}, selKey = null, radius = 1, home = {};
  var st = { th: 0, el: 0, r: 3, tth: 0, tel: 0, tr: 3, tx: 0, ty: 0, auto: false, section: false };

  function resize() { var w = innerWidth, h = innerHeight; R.setSize(w, h); C.aspect = w / h; C.updateProjectionMatrix(); fit(); }
  function fit() {
    if (!root) return;
    var fov = C.fov * Math.PI / 180, aspect = C.aspect;
    var fitV = radius / Math.sin(fov / 2), fitH = radius / Math.sin(Math.atan(Math.tan(fov / 2) * aspect));
    home.r = Math.max(fitV, fitH) * 1.0 * (aspect < 1 ? 1.08 : 1);
    if (!st.moved) { st.tr = st.r = home.r; }
  }
  function resetView() {
    var d = new T.Vector3().fromArray(cfg.dir).normalize();
    st.tth = Math.atan2(d.x, d.z); st.tel = Math.asin(d.y); st.tr = home.r; st.tx = 0; st.ty = 0; st.moved = false;
  }

  /* ---- load ---- */
  GLBLite.load(cfg.model).then(function (g) {
    root = g.root;
    if (cfg.flip) root.scale.x = -1;
    root.updateMatrixWorld(true);
    var box = new T.Box3().setFromObject(root), c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3());
    var wrap = new T.Group(); wrap.add(root); S.add(wrap);
    root.position.sub(c); root.updateMatrixWorld(true);
    var k = 2 / Math.max(sz.x, sz.y, sz.z); wrap.scale.setScalar(k); wrap.updateMatrixWorld(true);
    radius = Math.max(sz.x, sz.y, sz.z) * k * 0.5;
    C.near = 0.05; C.far = 100; C.updateProjectionMatrix();
    g.meshes.forEach(function (m) {
      var mesh = m.mesh, b = base(m.name);
      mesh.material.side = T.DoubleSide;
      mesh.material.roughness = S.environment ? 0.4 : 0.72; mesh.material.metalness = 0;
      if (S.environment) mesh.material.envMapIntensity = 0.7;
      mesh.userData.key = b; mesh.userData.baseColor = mesh.material.color.clone();
      if (/^sec_/.test(b)) {
        var mb = new T.MeshBasicMaterial({ color: mesh.material.color.clone(), side: T.DoubleSide });
        mb.userData = { baseColor: mesh.material.color.clone() };
        mesh.material = mb; mesh.userData.basic = true;
        mesh.visible = false;
      }
      (groups[b] = groups[b] || []).push(mesh);
    });
    $('msg').hidden = true;
    resetView(); resize(); st.r = st.tr; st.th = st.tth; st.el = st.tel;
    buildUi(); requestAnimationFrame(loop);
    var sel = (q.get('sel') || '').replace(/[^a-z0-9_]/gi, '');
    if (sel && groups[sel]) { if (/^sec_/.test(sel) && cfg.section) { setSection(true); var sb2 = $('secBtn'); if (sb2) sb2.setAttribute('aria-pressed', 'true'); } select(sel); }
    window.__organsReady = true;
  }).catch(function (e) { $('msg').textContent = 'Could not load the model: ' + e.message; });

  /* ---- UI ---- */
  var layersOpen = false;
  function mk(tag, props, parent) { var e = document.createElement(tag); Object.keys(props || {}).forEach(function (k) { e[k] = props[k]; }); if (parent) parent.appendChild(e); return e; }
  function hex(m) { var c = (groups[m][0].userData.baseColor); return '#' + c.getHexString(); }
  var ICON = {
    layers: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    section: '<path d="M12 3a9 9 0 1 0 0 18z"/><path d="M12 3v18" stroke-dasharray="2 2.4"/>',
    hide: '<path d="M3 3l18 18"/><path d="M10.6 6.1A10 10 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3 3.4M6.5 7.5C4 9.2 3 12 3 12s4 6 9 6c1.2 0 2.3-.3 3.3-.7"/>',
    rotate: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
    swap: '<path d="M7 7h13l-3-3M17 17H4l3 3"/>',
    scan: '<path d="M4 7l8-4 8 4-8 4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/>',
    reset: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'
  };
  /* Side buttons: a small SVG symbol with a short caption under it. */
  function sideBtn(b, icon, label) {
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[icon] + '</svg><span></span>';
    b.lastChild.textContent = label; b.title = label; b.setAttribute('aria-label', label);
    return b;
  }
  function buildUi() {
    var btns = $('btns'), L = $('layers'), keys = Object.keys(groups);
    var rank = function (k) { var i = cfg.order.indexOf(k); return i < 0 ? 99 : i; };
    keys.sort(function (a, b) { return rank(a) - rank(b); });
    var lb = sideBtn(mk('button', { id: 'layersBtn' }, btns), 'layers', 'Layers'); lb.setAttribute('aria-pressed', 'false');
    lb.onclick = function () { layersOpen = !layersOpen; L.hidden = !layersOpen; lb.setAttribute('aria-pressed', String(layersOpen)); };
    if (cfg.section) {
      var sb = sideBtn(mk('button', { id: 'secBtn' }, btns), 'section', 'Cross-section'); sb.setAttribute('aria-pressed', 'false');
      sb.onclick = function () { setSection(!st.section); sb.setAttribute('aria-pressed', String(st.section)); };
    }
    (cfg.toggles || []).forEach(function (t) {
      var b = sideBtn(mk('button', {}, btns), 'hide', t.label); b.setAttribute('aria-pressed', 'false'); var on = false;
      b.onclick = function () { on = !on; b.setAttribute('aria-pressed', String(on)); t.hide.forEach(function (k) { (groups[k] || []).forEach(function (m) { m.userData.hiddenByToggle = on; }); }); applyVis(); };
    });
    if (embedded) (cfg.extra || []).forEach(function (x, i) {
      var b = mk('button', { id: 'lvBtn', title: x.label, onclick: function () { go(x.scene); } }, document.body);
      b.style.top = (68 + i * 52) + 'px';
      b.setAttribute('aria-label', x.label);
      b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>';
    });
    if (cfg.sw) {
      var sw2 = sideBtn(mk('button', { id: 'swBtn' }, btns), cfg.sw.icon || 'swap', cfg.sw.label);
      sw2.onclick = function () { var u = new URLSearchParams(location.search); u.set('m', cfg.sw.model); u.delete('b'); u.delete('sel'); location.search = u.toString(); };
    }
    var sp = sideBtn(mk('button', {}, btns), 'rotate', 'Auto-rotate'); sp.setAttribute('aria-pressed', 'false');
    sp.onclick = function () { st.auto = !st.auto; sp.setAttribute('aria-pressed', String(st.auto)); };
    sideBtn(mk('button', { id: 'resetBtn', onclick: function () { resetView(); } }, btns), 'reset', 'Reset view');
    /* "Scan" button: shown only when the atlas has an example CT/MRI that contains this organ. */
    if (embedded) {
      window.addEventListener('message', function (e) {
        var d = e.data;
        if (e.origin !== location.origin || !d || d.type !== 'scan:avail' || !d.ok || d.name !== cfg.title || $('scanBtn')) return;
        var scb = sideBtn(mk('button', { id: 'scanBtn' }), 'scan', 'Scan');
        scb.onclick = function () { parent.postMessage({ type: 'scan:open', name: cfg.title }, location.origin); };
        btns.insertBefore(scb, sp);
      });
      parent.postMessage({ type: 'scan:query', name: cfg.title }, location.origin);
    }
    if (!isBone) keys.forEach(function (k) {
      var row = mk('label', {}, L), sw = mk('i', {}, row); sw.style.background = hex(k);
      var cb = mk('input', { type: 'checkbox', checked: !/^sec_/.test(k) }, row); cb.dataset.key = k;
      mk('span', { textContent: (cfg.parts[k] || [k])[0] }, row);
      cb.onchange = function () { groups[k].forEach(function (m) { m.userData.layerOff = !cb.checked; }); applyVis(); };
    });
    else lb.hidden = true;
    var d = $('info'); d.hidden = false;
    goBtn = mk('button', { id: 'goBtn', hidden: true }, d); goBtn.onclick = function () { if (selKey && cfg.links && cfg.links[selKey]) go(cfg.links[selKey]); };
    var first = cfg.parts[keys[0]] || [cfg.title, ''];
    d.innerHTML = '<b></b><p></p>'; d.appendChild(goBtn); d.querySelector('b').textContent = isBone ? first[0] : cfg.title; d.querySelector('p').textContent = isBone ? first[1] : (cfg.intro || 'Tap a part of the model to read about it. Drag to turn, pinch to zoom, double-tap to reset.');
  }
  var embedded = q.get('embed') === '1' && parent !== window, goBtn = null;
  function go(scene) { if (embedded) parent.postMessage({ type: 'organs:go', scene: String(scene).replace(/[^a-z0-9_]/gi, ''), key: selKey || '' }, location.origin); }
  function applyVis() {
    Object.keys(groups).forEach(function (k) {
      var sec = /^sec_/.test(k);
      groups[k].forEach(function (m) {
        var show = !m.userData.layerOff && !m.userData.hiddenByToggle;
        if (cfg.section) show = show && (st.section ? sec : !sec);
        m.visible = show;
      });
    });
  }
  function setSection(on) {
    st.section = on;
    Object.keys(groups).forEach(function (k) { groups[k].forEach(function (m) { m.userData.layerOff = false; }); });
    document.querySelectorAll('#layers input').forEach(function (cb) { cb.checked = on ? /^sec_/.test(cb.dataset.key) : !/^sec_/.test(cb.dataset.key); });
    applyVis();
  }
  function select(k) {
    selKey = k;
    Object.keys(groups).forEach(function (g) {
      groups[g].forEach(function (m) {
        var mat = m.material, on = g === k;
        if (mat.emissive) mat.emissive.setHex(on ? 0x3a2a14 : 0x000000);
      });
    });
    var d = $('info'), p = k && cfg.parts[k];
    if (goBtn) { var ln = embedded && k && cfg.links && cfg.links[k]; goBtn.hidden = !ln; goBtn.textContent = 'Open inside \u25B8'; }
    if (p) { d.querySelector('b').textContent = p[0]; d.querySelector('p').textContent = p[1]; }
    else { d.querySelector('b').textContent = k ? k.replace(/_/g, ' ') : cfg.title; d.querySelector('p').textContent = k ? '' : 'Tap a part of the model to read about it.'; }
  }

  /* ---- gestures: one finger turns, two fingers zoom, tap selects, double tap resets ---- */
  var pts = new Map(), moved = 0, t0 = 0, pd = 0, lastTap = 0, ray = new T.Raycaster();
  var cv = R.domElement;
  function pinch() { if (pts.size < 2) return 0; var a = Array.from(pts.values()); return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
  cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { moved = 0; t0 = Date.now(); } pd = pinch(); });
  cv.addEventListener('pointermove', function (e) {
    var p = pts.get(e.pointerId); if (!p) return;
    var dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 1) { st.tth -= dx * 0.01; st.tel = Math.max(-1.4, Math.min(1.4, st.tel + dy * 0.01)); st.moved = true; }
    else { var d = pinch(); if (pd && d) { st.tr = Math.max(home.r * 0.35, Math.min(home.r * 2.5, st.tr * Math.max(0.9, Math.min(1.1, pd / d)))); st.moved = true; } pd = d; }
  });
  function up(e) {
    if (e.type === 'pointerup' && pts.size === 1 && moved < 8 && Date.now() - t0 < 400) {
      var now = Date.now();
      if (now - lastTap < 350) { lastTap = 0; resetView(); }
      else {
        lastTap = now;
        ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), C);
        var vis = []; root.traverse(function (o) { if (o.isMesh && o.visible) vis.push(o); });
        var h = ray.intersectObjects(vis, false)[0];
        select(h ? h.object.userData.key : null);
      }
    }
    pts.delete(e.pointerId); pd = 0;
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (e) { e.preventDefault(); st.tr = Math.max(home.r * 0.35, Math.min(home.r * 2.5, st.tr * (1 + e.deltaY * 0.001))); st.moved = true; }, { passive: false });

  var last = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (t - last) / 1000 || 0), f = 1 - Math.exp(-dt * 10); last = t;
    if (st.auto && !pts.size) st.tth += dt * 0.5;
    st.th += (st.tth - st.th) * f; st.el += (st.tel - st.el) * f; st.r += (st.tr - st.r) * f;
    C.position.set(st.r * Math.sin(st.th) * Math.cos(st.el), st.r * Math.sin(st.el), st.r * Math.cos(st.th) * Math.cos(st.el));
    C.lookAt(0, 0, 0); R.render(S, C);
  }

  $('close').onclick = function () {
    if (q.get('embed') === '1' && parent !== window) parent.postMessage({ type: 'organs:close' }, location.origin);
    else history.length > 1 ? history.back() : (location.href = '../human-atlas-3d.html');
  };
  addEventListener('resize', resize);
  window.__organs = { st: st, select: select, setSection: setSection };
})();
