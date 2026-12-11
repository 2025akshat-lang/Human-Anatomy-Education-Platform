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
    'Acromion': 0xe3c27a, 'Spine of scapula': 0xd8955a, 'Coracoid process': 0x6fb7c9, 'Scapular neck': 0xa98fd0, 'Superior angle': 0xe58aa0,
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
      else if (chip) P.onTap = function (h) { if (/cartilage|labrum/.test(name)) return false; setCutY((Y0 - h.point.y) / S); return curCap ? true : false; };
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

    /* ---- cut caps (built once, shown one at a time). Layout follows the thorax cross-section reference:
          thin ivory cortical plate, a swollen lateral border / neck filled with red marrow + cream trabecular struts,
          and muscle + fat slabs lying on both faces. ---- */
    var PC = mkPart('Compact (cortical) bone', 0), PN = mkPart('Cancellous (spongy) bone', 0),
      PMa = mkPart('Subscapularis (muscle on the front face)', 0), PMp = mkPart('Posterior muscles (supra/infraspinatus)', 0), PF = mkPart('Fat and fascia', 0),
      caps = [], noRay = function () {}, rayProto = T.Mesh.prototype.raycast;
    function geo(arr) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return g; }
    function quad(arr, A, B, C, D2, Yo) { arr.push(A[0], Yo, A[2], B[0], Yo, B[2], C[0], Yo, C[2], A[0], Yo, A[2], C[0], Yo, C[2], D2[0], Yo, D2[2]); }
    function buildCap(c, ci) {
      var runs = M.section(c.y), Y = W(0, c.y, 0)[1], cp = [], np = [], tp = [], mA = [], mP = [], fp = [], R = rnd(7 + ci * 13);
      runs.forEach(function (run) {
        var ex = M.edgeX(c.y);
        for (var i = 0; i < run.length - 1; i++) {
          var a = run[i], b = run[i + 1];
          function Q(arr, z0a, z1a, z0b, z1b, yo) { quad(arr, W(a.x, c.y, z0a), W(b.x, c.y, z0b), W(b.x, c.y, z1b), W(a.x, c.y, z1a), Y + yo); }
          Q(cp, a.zb, a.zf, b.zb, b.zf, 0.0008);                                          // compact bone, full thickness
          var ct = 1.6 + (a.d < 10 ? 0.9 : 0) + (ci === 2 && a.x < ex + 9 ? 3 : 0), ta = a.zf - a.zb, tb = b.zf - b.zb;
          if (ta > 8 && tb > 8 && a.d > ct && b.d > ct) Q(np, a.zb + ct, a.zf - ct, b.zb + ct, b.zf - ct, 0.0013);      // marrow space where the bone is thick
          var m1 = 20 + 4 * Math.sin(a.x * 0.045 + ci), m2 = m1 + 5;                                              // muscle then fat
          Q(mA, a.zf + 0.8, a.zf + m1, b.zf + 0.8, b.zf + m1, 0.0004); Q(fp, a.zf + m1, a.zf + m2, b.zf + m1, b.zf + m2, 0.0004);
          Q(mP, a.zb - m1, a.zb - 0.8, b.zb - m1, b.zb - 0.8, 0.0004); Q(fp, a.zb - m2, a.zb - m1, b.zb - m2, b.zb - m1, 0.0004);
          if (ta > 8 && tb > 8 && a.d > ct + 1 && a.x % 3 === 0 && R() < 0.8) {          // crossing trabecular struts (X pattern) between the two cortices
            var z0 = a.zb + ct, z1 = a.zf - ct, sg = (Math.floor(a.x / 3) & 1) ? 1 : -1, span = z1 - z0, tilt = ci === 2 ? (a.x - ex) * 0.05 : 0, dxs = sg * (span * (0.7 + 0.5 * R())) + tilt;
            if (M.sdf(a.x + dxs, c.y) < ct + 2) continue;
            var wdt = 0.55 + 0.4 * R(), P0 = [a.x, z0], P1 = [a.x + dxs, z1], nx = (z1 - z0), nz = -(P1[0] - P0[0]), nl = Math.hypot(nx, nz) || 1; nx = nx / nl * wdt; nz = nz / nl * wdt;
            quad(tp, W(P0[0] - nx, c.y, P0[1] - nz), W(P0[0] + nx, c.y, P0[1] + nz), W(P1[0] + nx, c.y, P1[1] + nz), W(P1[0] - nx, c.y, P1[1] - nz), Y + 0.002);
          }
        }
      });
      var cm = cp.length ? add(geo(cp), 0xf6edd2, 0, 0, 0, { op: 1 }, PC) : null, nm = np.length ? add(geo(np), 0xa9483a, 0, 0, 0, { op: 1 }, PN) : null,
        tm = tp.length ? add(geo(tp), 0xf1e3c0, 0, 0, 0, { op: 1 }, PN) : null, ma = add(geo(mA), 0xc4705c, 0, 0, 0, { op: 1 }, PMa), mp = add(geo(mP), 0xb8604e, 0, 0, 0, { op: 1 }, PMp), ft = add(geo(fp), 0xf3e2b0, 0, 0, 0, { op: 1 }, PF);
      var all = [cm, nm, tm, ma, mp, ft].filter(Boolean);
      all.forEach(function (m) { m.material.side = T.DoubleSide; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.roughness = 0.85; });
      tm && (tm.material.polygonOffsetFactor = -4);
      return { bone: [cm, nm, tm].filter(Boolean), ctx: [ma, mp, ft], empty: !runs.length };
    }
    var showCtx = true, capCache = {}, curCap = null, curY = null, cutBtn = null, Y0 = W(0, 0, 0)[1];
    function setVis(m, on) { m.visible = on; m.raycast = on ? rayProto : noRay; }
    function capShowObj(c, on) { if (!c) return; c.bone.forEach(function (m) { setVis(m, on); }); c.ctx.forEach(function (m) { setVis(m, on && showCtx); }); }
    function regionOf(y) { return y < 125 ? 'acromion / spine level' : y < 230 ? 'neck + glenoid level' : 'body level'; }
    function setCutY(y) {                                              // y = reference-px height, null = no cut
      if (curCap) capShowObj(curCap, false);
      curCap = null; curY = null;
      var dn = document.getElementById('dn');
      if (y != null) {
        y = Math.round(y / 4) * 4;
        var c = capCache[y] || (capCache[y] = buildCap({ y: y }, y >= 150 && y <= 225 ? 2 : y < 150 ? 1 : 0));
        if (c.empty) y = null; else { curCap = c; curY = y; }
      }
      if (curCap) { clip.constant = W(0, curY, 0)[1] + 0.0016; capShowObj(curCap, true); } else clip.constant = 1000;
      if (ctx.cam) ctx.cam(curCap ? 0.45 : 0.55, curCap ? 1.0 : 0.3);
      if (dn && curCap) { dn.hidden = false; dn.innerHTML = '<b>Cross-section: ' + regionOf(curY) + '</b><br>You tapped the bone here, so it is cut at this height. Cream = compact bone, dark red = marrow space with cream trabeculae, red = muscle, yellow = fat. Tap the bone at another height to move the cut.'; }
      else if (dn) dn.hidden = true;
      if (cutBtn) { cutBtn.textContent = curCap ? 'Cut: ON (tap to remove)' : 'Cut: Off'; cutBtn.classList.toggle('on', !!curCap); }
    }
    var presetI = -1;

    /* ---- colour coding ---- */
    function setColour(on) {
      coded = on;
      M.names.forEach(function (n) { if (meshes[n]) meshes[n].material.color.setHex(on ? CODE[n] : IVORY); });
    }
    setColour(true);

    setTimeout(function () {                                   // buttons are appended after the viewer builds its chip list
      var dl = document.getElementById('dl'); if (!dl || document.getElementById('sccut')) return;
      cutBtn = document.createElement('button'); cutBtn.id = 'sccut'; cutBtn.textContent = 'Cut: Off';
      cutBtn.onclick = function (e) { e.stopPropagation(); setCutY(curCap ? null : CUTS[0].y); };
      var cb = document.createElement('button'); cb.id = 'sccol'; cb.className = 'on'; cb.textContent = 'Colour: ON';
      cb.onclick = function (e) { e.stopPropagation(); setColour(!coded); cb.classList.toggle('on', coded); cb.textContent = 'Colour: ' + (coded ? 'ON' : 'OFF'); };
      var mb = document.createElement('button'); mb.id = 'scmus'; mb.className = 'on'; mb.textContent = 'Muscles: ON';
      mb.onclick = function (e) { e.stopPropagation(); showCtx = !showCtx; mb.classList.toggle('on', showCtx); mb.textContent = 'Muscles: ' + (showCtx ? 'ON' : 'OFF'); if (curCap) capShowObj(curCap, true); };
      dl.appendChild(cutBtn); dl.appendChild(mb); dl.appendChild(cb);
    }, 0);

    /* ---- labels (reference px -> world) ---- */
    function L(nm, x, y, z) { return [nm, W(x, y, z)]; }
    var F = M.F;
    lab([L('Acromion', 175, 96, F(175, 98, 4).zf), L('Coracoid', 190, 140, F(200, 138, 8).zf), L('Glenoid', 216, 178, 0), L('Spine', 360, 140, F(380, 150, 8).zb - 4),
      L('Superior angle', 425, 86, F(425, 92, 6).zf), L('Inferior angle', 445, 410, F(445, 400, 6).zf), L('Medial border', 470, 300, F(466, 300, 6).zf), L('Lateral border', M.edgeX(330) - 2, 330, F(M.edgeX(330) + 4, 330, 4).zf)], '#dce8e8');
  }
  window.ScapulaSection = ScapulaSection;
})();
