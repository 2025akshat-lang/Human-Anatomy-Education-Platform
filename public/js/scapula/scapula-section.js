/* scapula-section.js  -  4D "Inside" view of the scapula (replaces the generic floating flat-bone cutaway).
 * Needs js/scapula/scapula-shape.js (the solid model). Entry point: window.ScapulaSection(ctx),
 * ctx = { T, add, part, tube, lab, from, sel } supplied by public/human-atlas-3d.html.
 *
 * - 12 bone landmarks (acromion, spine, coracoid, neck, angles, borders, 3 fossae), each tappable, plus
 *   the glenoid cartilage and the glenoid labrum.
 * - "Cut" button: Off -> Body -> Spine + coracoid -> Neck + glenoid. A clipping plane slices the real model and a
 *   cap shows compact (cortical) bone and cancellous (spongy) bone with trabeculae, built from the same thickness
 *   model, so the interior is attached to the bone and not floating.
 * - Colour button toggles colour coding.
 * - Later patches can attach finer views to a part:  ScapulaParts.define('Glenoid cavity', {v:'microViewKey', onTap:function(hit,part){...}})
 *   (define BEFORE the scapula view is opened; v = micro-view key used by the viewer's existing Micro view button).
 */
(function () {
  'use strict';
  var REG = { cfg: {} };
  window.ScapulaParts = { define: function (name, cfg) { REG.cfg[name] = cfg || {}; }, cfg: REG.cfg };

  var INFO = {
    'Acromial angle': 'Palpable corner where the lateral border of the acromion turns into the crest of the spine; a landmark for measuring the arm and for deltoid injections.',
    'Clavicular (acromial) facet': 'Small oval facet on the front edge of the acromion that forms the acromioclavicular joint with the lateral end of the clavicle.',
    'Root of spine': 'Flat, triangular start of the spine on the medial border, where it fades into the back of the blade. The lower trapezius tendon glides over it.',
    'Deltoid tubercle': 'Small bump on the back border of the spine near its root; the deltoid arises from the spine in front of it and trapezius inserts behind it.',
    'Suprascapular notch': 'U-shaped notch on the superior border at the base of the coracoid. The transverse scapular ligament bridges it: the suprascapular nerve passes under the ligament and the artery over it.',
    'Supraglenoid tubercle': 'Rough bump just above the glenoid cavity; the long head of the biceps brachii attaches here and blends into the labrum.',
    'Infraglenoid tubercle': 'Rough ridge just below the glenoid cavity on the lateral border; the long head of triceps brachii arises here.',
    'Spinoglenoid (greater scapular) notch': 'Gap behind the neck, between the lateral end of the spine and the glenoid. The suprascapular nerve and vessels pass through it to reach infraspinatus.',
    'Acromion': 'Flat lateral end of the scapular spine that forms the point of the shoulder. It meets the clavicle at the acromioclavicular joint and roofs the subacromial space; the deltoid and trapezius attach to it.',
    'Spine of scapula': 'Prominent ridge on the back of the bone that separates the supraspinous and infraspinous fossae. Trapezius and deltoid attach along it; laterally it widens into the acromion.',
    'Coracoid process': 'Hook-shaped projection from the upper neck that points forward and outward. Pectoralis minor, coracobrachialis and the short head of biceps attach to it, and the coracoclavicular ligaments run from it to the clavicle.',
    'Scapular neck': 'Thick, slightly narrowed part that joins the body to the glenoid. It is strong in cancellous bone and is a common site of scapular fractures.',
    'Superior angle': 'Upper medial corner where the superior and medial borders meet; levator scapulae attaches here.',
    'Inferior angle': 'Lowest point of the bone; teres major attaches near it and it is the landmark used for the 7th rib / T7 level. It slides across the ribs when the arm is raised.',
    'Medial border': 'Vertebral border, running parallel to the spine of the vertebral column. Serratus anterior, rhomboid minor and rhomboid major attach along it. Winging of the scapula appears here if serratus anterior is weak.',
    'Lateral border': 'Axillary border, the thickest border and the strongest part of the body. Teres minor and teres major arise near it, and the long head of triceps attaches just below the glenoid.',
    'Superior border': 'Thinnest border, running from the superior angle to the coracoid base. It carries the suprascapular notch, crossed by the transverse scapular ligament (nerve below the ligament, artery above).',
    'Supraspinous fossa': 'Shallow hollow above the spine on the back of the bone; origin of supraspinatus (starts shoulder abduction).',
    'Infraspinous fossa': 'Large hollow below the spine on the back of the bone; origin of infraspinatus (external rotation of the arm).',
    'Subscapular fossa': 'Broad, shallow, concave front (costal) surface facing the ribs; origin of subscapularis, an internal rotator and key stabiliser of the shoulder.',
    'Glenoid cavity (cartilage)': 'Shallow, pear-shaped socket that receives the head of the humerus (narrower above, wider below). It is covered by hyaline cartilage that is thickest at its rim; the shallow shape gives the shoulder its large range of motion at the cost of stability.',
    'Glenoid labrum': 'Fibrocartilage rim that deepens the glenoid. The long head of biceps blends into its upper part; tears (SLAP, Bankart) occur here.',
    'Subscapularis (muscle on the front face)': 'Fills the subscapular fossa between the scapula and the ribs (serratus anterior lies between it and the chest wall). Internal rotator of the arm and a dynamic front stabiliser of the shoulder.',
    'Posterior muscles (supra/infraspinatus)': 'Supraspinatus lies above the spine and infraspinatus below it, both on the back of the blade under trapezius and deltoid. Rotator cuff muscles that abduct and externally rotate the arm.',
    'Fat and fascia': 'Fascia and fat layer wrapping the muscles, separating them from the skin and from the thoracic wall.',
    'Compact (cortical) bone': 'Dense outer layer. In the scapula it is only 1 to 3 mm over most of the thin body, so those areas are almost entirely compact bone. (Thickness is exaggerated about 2x in this model.)',
    'Cancellous (spongy) bone': 'Trabeculae follow the stress lines: a fan from the glenoid subchondral plate into the neck and lateral border. Honeycomb of trabeculae with red marrow between the compact layers. In the scapula it is found only where the bone is thick: neck and glenoid, lateral border, base of the spine, acromion and coracoid base.'
  };
  var CODE = {
    'Acromion': 0xe3c27a, 'Acromial angle': 0xf2d98d, 'Clavicular (acromial) facet': 0xffffff, 'Root of spine': 0xc77f46, 'Deltoid tubercle': 0xff9a3c, 'Suprascapular notch': 0xff6b6b, 'Supraglenoid tubercle': 0x5aa9ff, 'Infraglenoid tubercle': 0x7a6bff, 'Spinoglenoid (greater scapular) notch': 0x39c6a5, 'Spine of scapula': 0xd8955a, 'Coracoid process': 0x6fb7c9, 'Scapular neck': 0xa98fd0, 'Superior angle': 0xe58aa0,
    'Inferior angle': 0xe58aa0, 'Medial border': 0x8fcf8f, 'Lateral border': 0xe7d46f, 'Superior border': 0xf0a87a,
    'Supraspinous fossa': 0xa9c9e6, 'Infraspinous fossa': 0x8db4da, 'Subscapular fossa': 0xd6c9a4
  };
  var IVORY = 0xe9e2cf;

  var CUTS = [
    { n: 'Body', y: 300, t: 'Cut through the body: thin compact bone with a thicker, cancellous-filled lateral border (left) and medial border (right).' },
    { n: 'Spine + coracoid', y: 140, t: 'Cut through the spine and the coracoid: the spine is a triangular ridge with a cancellous core; the coracoid is a short thick bar.' },
    { n: 'Neck + glenoid', y: 180, t: 'Cut through the neck and glenoid: the thick neck is cortical shell around a cancellous core; the glenoid cartilage covers the lateral face.' }
  ];

  function rnd(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function ScapulaSection(ctx) {
    var T = ctx.T, add = ctx.add, part = ctx.part, lab = ctx.lab;
    if (!window.ScapulaShape) { console.error('[atlas] js/scapula/scapula-shape.js not loaded'); return; }
    var S = 0.0078, M = window.ScapulaShape.create(S), W = M.W;
    var posA = new T.BufferAttribute(M.pos, 3), norA = new T.BufferAttribute(M.nor, 3);
    var clip = new T.Plane(new T.Vector3(0, -1, 0), 1000);
    var parts = {}, meshes = {}, coded = true;

    function mk(name, geo, col, P, rough) {
      var m = add(geo, col, 0, 0, 0, { op: 1 }, P);
      m.material.roughness = rough || 0.62; m.material.clippingPlanes = [clip]; m.material.needsUpdate = true; meshes[name] = m; return m;
    }
    function mkPart(name, chip) {
      var c = REG.cfg[name] || {}; var P = part(name, INFO[name] || name, chip, c.v); parts[name] = P;
      if (c.onTap) P.onTap = function (h) { return c.onTap(h, P); };
      else if (chip) P.onTap = function (h) { if (/cartilage|labrum/.test(name)) return false; setCutY((Y0 - h.point.y) / S); return curY != null; };
      return P;
    }

    /* ---- bone landmark meshes (share one vertex buffer; each owns its triangles) ---- */
    M.names.forEach(function (n) {
      var ix = M.cls[n]; if (!ix.length) return;
      var g = new T.BufferGeometry(); g.setAttribute('position', posA); g.setAttribute('normal', norA); g.setIndex(ix);
      mk(n, g, CODE[n], mkPart(n, 1));
    });

    /* ---- glenoid cartilage + labrum ---- */
    var gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(M.glenoid.pos, 3)); gg.setIndex(M.glenoid.idx); gg.computeVertexNormals();
    mk('Glenoid cavity (cartilage)', gg, 0x8fd0ea, mkPart('Glenoid cavity (cartilage)', 1), 0.35);
    var curve = new T.CatmullRomCurve3(M.glenoid.ring.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), true);
    mk('Glenoid labrum', new T.TubeGeometry(curve, 72, 2.6 * S, 8, true), 0xf0f4f8, mkPart('Glenoid labrum', 1), 0.5);

    /* ---- cross-section panel: a flat 2D textbook-style section drawn from the same thickness model.
          The 3D bone is never changed; tapping the bone only draws a marker line and opens this panel. ---- */
    var showCtx = true, curY = null, cutBtn = null, Y0 = W(0, 0, 0)[1], panel = null, cv = null, plane = null;
    function regionOf(y) { return y < 125 ? 'acromion / spine level' : y < 230 ? 'neck + glenoid level' : 'body level'; }
    function ensurePanel() {
      if (panel) return;
      panel = document.createElement('div'); panel.id = 'scsec';
      panel.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:84px;width:min(94vw,640px);background:rgba(8,14,18,.94);border:1px solid rgba(160,200,200,.25);border-radius:14px;padding:8px 10px 10px;z-index:30;color:#dce8e8;font:12px/1.35 system-ui,sans-serif;display:none';
      panel.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b id="scst" style="font-size:13px"></b><span><button id="scmu" style="margin-right:6px;background:none;border:1px solid #567;border-radius:8px;color:inherit;padding:2px 8px">Muscles: ON</button><button id="scx" style="background:none;border:1px solid #567;border-radius:8px;color:inherit;padding:2px 8px">Close</button></span></div><canvas id="sccv" style="width:100%;height:210px;display:block;margin-top:6px"></canvas><div style="opacity:.75;margin-top:4px">Anterior (front) is up. Thickness is exaggerated. Tap the bone at another height to move the cut.</div>';
      document.body.appendChild(panel); cv = panel.querySelector('#sccv');
      ['pointerdown', 'pointerup', 'click', 'touchstart'].forEach(function (ev) { panel.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      panel.querySelector('#scx').onclick = function () { setCutY(null); };
      panel.querySelector('#scmu').onclick = function (e) { showCtx = !showCtx; e.target.textContent = 'Muscles: ' + (showCtx ? 'ON' : 'OFF'); if (curY != null) draw(curY); };
    }
    function draw(y) {
      var runs = M.section(y), dpr = Math.min(2, window.devicePixelRatio || 1), Wc = cv.clientWidth, Hc = cv.clientHeight;
      cv.width = Wc * dpr; cv.height = Hc * dpr; var g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, Wc, Hc);
      var x0 = 1e9, x1 = -1e9; runs.forEach(function (r) { r.forEach(function (s) { x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); }); });
      var pad = 14, sx = (Wc - 2 * pad) / (x1 - x0), z0 = 1e9, z1 = -1e9; runs.forEach(function (r) { r.forEach(function (s) { z0 = Math.min(z0, s.zb); z1 = Math.max(z1, s.zf); }); });
      var ext = (z1 - z0) + 2 * (showCtx ? 15 : 0) + 4, K = Math.min(2.5, (Hc - 34) / (ext * sx)), zc = (z0 + z1) / 2;
      function X(x) { return pad + (x - x0) * sx; } function Z(z) { return Hc / 2 - (z - zc) * sx * K; }
      function band(r, fz0, fz1, col, off) { g.beginPath(); r.forEach(function (s, i) { var q = fz0(s); i ? g.lineTo(X(s.x), Z(q)) : g.moveTo(X(s.x), Z(q)); }); for (var i = r.length - 1; i >= 0; i--) g.lineTo(X(r[i].x), Z(fz1(r[i]))); g.closePath(); g.fillStyle = col; g.fill(); }
      var mus = 11, fat = 3.5;
      runs.forEach(function (r) {
        if (showCtx) {
          band(r, function (s) { return s.zf + mus + fat; }, function (s) { return s.zf + mus; }, '#f3e2b0');
          band(r, function (s) { return s.zf + mus; }, function (s) { return s.zf; }, '#c4705c');
          band(r, function (s) { return s.zb; }, function (s) { return s.zb - mus; }, '#b8604e');
          band(r, function (s) { return s.zb - mus; }, function (s) { return s.zb - mus - fat; }, '#f3e2b0');
        }
        band(r, function (s) { return s.zf; }, function (s) { return s.zb; }, '#f6edd2');                                   // compact bone
        var ex = M.edgeX(y), core = r.filter(function (s) { var ct = 1.6 + (s.d < 10 ? 0.9 : 0) + (y >= 150 && y <= 225 && s.x < ex + 9 ? 3 : 0); return s.zf - s.zb > 8 && s.d > ct; });
        if (core.length > 1) {
          var ctf = function (s) { return 1.6 + (s.d < 10 ? 0.9 : 0) + (y >= 150 && y <= 225 && s.x < ex + 9 ? 3 : 0); };
          band(core, function (s) { return s.zf - ctf(s); }, function (s) { return s.zb + ctf(s); }, '#a9483a');
          g.strokeStyle = '#f1e3c0'; g.lineWidth = 1.1; var rr = rnd(11 + Math.round(y));
          core.forEach(function (s, i) { if (i % 3) return; var c = ctf(s), z0 = s.zb + c, z1 = s.zf - c, sg = (i / 3 & 1) ? 1 : -1, dx = sg * (z1 - z0) * (0.7 + 0.5 * rr()); g.beginPath(); g.moveTo(X(s.x), Z(z0)); g.lineTo(X(s.x + dx), Z(z1)); g.stroke(); });
        }
        g.strokeStyle = 'rgba(40,30,20,.55)'; g.lineWidth = 1; g.beginPath(); r.forEach(function (s, i) { i ? g.lineTo(X(s.x), Z(s.zf)) : g.moveTo(X(s.x), Z(s.zf)); }); g.stroke(); g.beginPath(); r.forEach(function (s, i) { i ? g.lineTo(X(s.x), Z(s.zb)) : g.moveTo(X(s.x), Z(s.zb)); }); g.stroke();
      });
      g.fillStyle = '#dce8e8'; g.font = '11px system-ui,sans-serif';
      g.fillText('lateral', pad, 12); g.textAlign = 'right'; g.fillText('medial', Wc - pad, 12); g.textAlign = 'left';
      if (showCtx) { g.fillText('Subscapularis (front)', Wc / 2 - 50, 26); g.fillText('Supra/infraspinatus (back)', Wc / 2 - 60, Hc - 8); }
    }
    function setCutY(y) {                                              // y = reference-px height, null = no cut
      var dn = document.getElementById('dn'); ensurePanel(); curY = null;
      if (y != null && M.section(y).length) curY = Math.round(y / 4) * 4;
      if (plane) { plane.parent && plane.parent.remove(plane); plane = null; }
      if (curY != null) {
        panel.style.display = 'block'; draw(curY); panel.querySelector('#scst').textContent = 'Cross-section: ' + regionOf(curY);
        var xs = M.section(curY).reduce(function (a, r) { return a.concat(r.map(function (s) { return s.x; })); }, []), xa = Math.min.apply(null, xs), xb = Math.max.apply(null, xs);
        var gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute([].concat(W(xa - 6, curY, -12), W(xb + 6, curY, -12), W(xb + 6, curY, 40), W(xa - 6, curY, 40), W(xa - 6, curY, -12)), 3));
        plane = new T.Line(gg, new T.LineBasicMaterial({ color: 0xffd36b })); meshes['Glenoid labrum'].parent.add(plane);
      } else panel.style.display = 'none';
      if (dn) dn.hidden = true;
      if (cutBtn) { cutBtn.textContent = curY != null ? 'Section: ON (close)' : 'Section: Off'; cutBtn.classList.toggle('on', curY != null); }
    }
    var CUTS_UNUSED = null;

    /* ---- colour coding ---- */
    function setColour(on) {
      coded = on;
      M.names.forEach(function (n) { if (meshes[n]) meshes[n].material.color.setHex(on ? CODE[n] : IVORY); });
    }
    setColour(true);

    setTimeout(function () {                                   // buttons are appended after the viewer builds its chip list
      var dl = document.getElementById('dl'); if (!dl || document.getElementById('sccut')) return;
      cutBtn = document.createElement('button'); cutBtn.id = 'sccut'; cutBtn.textContent = 'Section: Off';
      cutBtn.onclick = function (e) { e.stopPropagation(); setCutY(curY != null ? null : 300); };
      var cb = document.createElement('button'); cb.id = 'sccol'; cb.className = 'on'; cb.textContent = 'Colour: ON';
      cb.onclick = function (e) { e.stopPropagation(); setColour(!coded); cb.classList.toggle('on', coded); cb.textContent = 'Colour: ' + (coded ? 'ON' : 'OFF'); };
      var VIEWS = [['Front (anterior)', 0.55, 0.3], ['Back (posterior)', 3.14 - 0.55, 0.3], ['Side (lateral)', -1.5708, 0.25], ['Top', 0.3, 1.3]], vi = 0;
      var vb = document.createElement('button'); vb.id = 'scview'; vb.textContent = 'View: ' + VIEWS[0][0];
      vb.onclick = function (e) { e.stopPropagation(); vi = (vi + 1) % VIEWS.length; vb.textContent = 'View: ' + VIEWS[vi][0]; if (ctx.cam) ctx.cam(VIEWS[vi][1], VIEWS[vi][2]); };
      dl.appendChild(vb); dl.appendChild(cutBtn); dl.appendChild(cb);
    }, 0);

    var watch = setInterval(function () {                       // remove the panel once the detail view is closed
      if (!document.getElementById('sccut')) { clearInterval(watch); if (panel) panel.remove(); panel = null; }
    }, 400);

    /* ---- labels (reference px -> world) ---- */
    function L(nm, x, y, z) { return [nm, W(x, y, z)]; }
    var F = M.F;
    function EP(y) { return M.edgeX(y); }
    lab([L('Acromion', 175, 96, F(175, 98, 4).zf), L('Clavicular facet', 203, 88, F(203, 90, 4).zf), L('Coracoid process', 195, 140, F(200, 138, 8).zf), L('Glenoid cavity', 216, 178, 0),
      L('Supraglenoid tubercle', 236, 150, F(240, 150, 6).zf), L('Infraglenoid tubercle', 236, 213, F(240, 212, 6).zf), L('Suprascapular notch', 268, 104, F(268, 108, 3).zf),
      L('Superior angle', 425, 86, F(425, 92, 6).zf), L('Inferior angle', 445, 410, F(445, 400, 6).zf), L('Medial border', 470, 300, F(466, 300, 6).zf), L('Lateral border', EP(330) - 2, 330, F(EP(330) + 4, 330, 4).zf),
      L('Spine of scapula', 360, 140, F(380, 150, 8).zb - 4), L('Deltoid tubercle', 415, 154, F(415, 154, 8).zb - 4), L('Spinoglenoid notch', 272, 150, F(272, 150, 8).zb - 4),
      L('Acromial angle', 172, 106, F(172, 106, 4).zb - 3), L('Supraspinous fossa', 330, 100, F(330, 104, 8).zb - 3), L('Infraspinous fossa', 380, 260, F(380, 260, 8).zb - 3), L('Subscapular fossa', 360, 280, F(360, 280, 8).zf)], '#dce8e8');
  }

  window.ScapulaSection = ScapulaSection;
})();