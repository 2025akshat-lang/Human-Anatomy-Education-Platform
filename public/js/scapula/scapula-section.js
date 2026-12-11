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
    'Compact (cortical) bone': 'Dense outer layer. In the scapula it is only 1 to 3 mm over most of the thin body, so those areas are almost entirely compact bone. (Thickness is exaggerated about 2x in this model.)',
    'Cancellous (spongy) bone': 'Honeycomb of trabeculae with red marrow between the compact layers. In the scapula it is found only where the bone is thick: neck and glenoid, lateral border, base of the spine, acromion and coracoid base.'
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

    /* ---- cut caps (built once, shown one at a time) ---- */
    var PC = mkPart('Compact (cortical) bone', 0), PN = mkPart('Cancellous (spongy) bone', 0), caps = [], noRay = function () {};
    var rayProto = T.Mesh.prototype.raycast;
    CUTS.forEach(function (c, ci) {
      var runs = M.section(c.y), Y = W(0, c.y, 0)[1], cp = [], np = [], lp = [], R = rnd(7 + ci * 13);
      runs.forEach(function (run) {
        for (var i = 0; i < run.length - 1; i++) {
          var a = run[i], b = run[i + 1], A0 = W(a.x, c.y, a.zb), A1 = W(a.x, c.y, a.zf), B0 = W(b.x, c.y, b.zb), B1 = W(b.x, c.y, b.zf);
          cp.push(A0[0], Y + 0.0008, A0[2], B0[0], Y + 0.0008, B0[2], B1[0], Y + 0.0008, B1[2], A0[0], Y + 0.0008, A0[2], B1[0], Y + 0.0008, B1[2], A1[0], Y + 0.0008, A1[2]);
          var ct = 2.4, ta = a.zf - a.zb, tb = b.zf - b.zb;
          if (ta > 9 && tb > 9 && a.d > ct && b.d > ct) {
            var c0 = W(a.x, c.y, a.zb + ct), c1 = W(a.x, c.y, a.zf - ct), d0 = W(b.x, c.y, b.zb + ct), d1 = W(b.x, c.y, b.zf - ct);
            np.push(c0[0], Y + 0.0013, c0[2], d0[0], Y + 0.0013, d0[2], d1[0], Y + 0.0013, d1[2], c0[0], Y + 0.0013, c0[2], d1[0], Y + 0.0013, d1[2], c1[0], Y + 0.0013, c1[2]);
            if (R() < 0.22) {                                               // short criss-crossing trabeculae
              var z0 = a.zb + ct + R() * (ta - 2 * ct), z1 = Math.min(a.zf - ct, Math.max(a.zb + ct, z0 + (R() - 0.5) * 9)), x1 = a.x + (R() - 0.5) * 9;
              var p0 = W(a.x, c.y, z0), p1 = W(x1, c.y, z1); lp.push(p0[0], Y + 0.002, p0[2], p1[0], Y + 0.002, p1[2]);
            }
          }
        }
      });
      function geo(arr) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return g; }
      var cm = np.length || cp.length ? add(geo(cp), 0xffe9a8, 0, 0, 0, { op: 1 }, PC) : null, nm = np.length ? add(geo(np), 0xd9806e, 0, 0, 0, { op: 1 }, PN) : null, lines = null;
      [cm, nm].forEach(function (m) { if (m) { m.material.side = T.DoubleSide; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.roughness = 0.8; } });
      if (lp.length) {
        var lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
        lines = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0xfff1d6 })); (cm || nm).parent.add(lines);
      }
      caps.push({ comp: cm, canc: nm, lines: lines });
    });
    function capShow(ci, on) {
      var c = caps[ci]; if (!c) return;
      [c.comp, c.canc].forEach(function (m) { if (m) { m.visible = on; m.raycast = on ? rayProto : noRay; } });
      if (c.lines) c.lines.visible = on;
    }
    caps.forEach(function (c, i) { capShow(i, false); });

    var cutI = -1, cutBtn = null;
    function setCut(i) {
      if (cutI >= 0) capShow(cutI, false);
      cutI = i;
      if (i < 0) { clip.constant = 1000; } else { clip.constant = W(0, CUTS[i].y, 0)[1] + 0.0016; capShow(i, true); }
      if (ctx.cam) ctx.cam(i >= 0 ? 0.45 : 0.55, i >= 0 ? 1.0 : 0.3);
      var dn = document.getElementById('dn');
      if (dn && i >= 0) { dn.hidden = false; dn.innerHTML = '<b>Cut: ' + CUTS[i].n + '</b><br>' + CUTS[i].t + '<br><i>Tap the cut face: cream = compact bone, red = cancellous bone with trabeculae.</i>'; }
      else if (dn && i < 0) dn.hidden = true;
      if (cutBtn) { cutBtn.textContent = 'Cut: ' + (i < 0 ? 'Off' : CUTS[i].n); cutBtn.classList.toggle('on', i >= 0); }
    }

    /* ---- colour coding ---- */
    function setColour(on) {
      coded = on;
      M.names.forEach(function (n) { if (meshes[n]) meshes[n].material.color.setHex(on ? CODE[n] : IVORY); });
    }
    setColour(true);

    setTimeout(function () {                                   // buttons are appended after the viewer builds its chip list
      var dl = document.getElementById('dl'); if (!dl || document.getElementById('sccut')) return;
      cutBtn = document.createElement('button'); cutBtn.id = 'sccut'; cutBtn.textContent = 'Cut: Off';
      cutBtn.onclick = function (e) { e.stopPropagation(); setCut(cutI + 1 >= CUTS.length ? -1 : cutI + 1); };
      var cb = document.createElement('button'); cb.id = 'sccol'; cb.className = 'on'; cb.textContent = 'Colour: ON';
      cb.onclick = function (e) { e.stopPropagation(); setColour(!coded); cb.classList.toggle('on', coded); cb.textContent = 'Colour: ' + (coded ? 'ON' : 'OFF'); };
      dl.appendChild(cutBtn); dl.appendChild(cb);
    }, 0);

    /* ---- labels (reference px -> world) ---- */
    function L(nm, x, y, z) { return [nm, W(x, y, z)]; }
    var F = M.F;
    lab([L('Acromion', 175, 96, F(175, 98, 4).zf), L('Coracoid', 190, 140, F(200, 138, 8).zf), L('Glenoid', 216, 178, 0), L('Spine', 360, 140, F(380, 150, 8).zb - 4),
      L('Superior angle', 425, 86, F(425, 92, 6).zf), L('Inferior angle', 445, 410, F(445, 400, 6).zf), L('Medial border', 470, 300, F(466, 300, 6).zf), L('Lateral border', M.edgeX(330) - 2, 330, F(M.edgeX(330) + 4, 330, 4).zf)], '#dce8e8');
  }
  window.ScapulaSection = ScapulaSection;
})();
