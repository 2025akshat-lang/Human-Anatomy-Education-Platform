/* ==========================================================================
 * Skull cross-section add-on (standalone). Used only by the skull "Inside"
 * view. Draws 3D with the viewer's three.js r128; flat drawing as fallback.
 *
 *   SkullCross.mount(el)     when the skull view opens
 *   SkullCross.unmount()     when it closes or another view replaces it
 *   SkullCross.setSlot('brain', function (body, info) { ... })  to add the brain later
 *
 * Everything stays inside `el`.
 * ======================================================================== */
(function () {
  'use strict';

  var C = { fro: '#6fb3d9', sph: '#e8c95c', tem: '#c4574c', par: '#6fae6a', occ: '#d98b4a', eth: '#c98bc4' };

  var INFO = {
    fro: ['Frontal bone', 'The orbital plates support the frontal lobes; the frontal crest anchors the falx cerebri.'],
    eth: ['Ethmoid: cribriform plate and crista galli', 'Olfactory nerve fibres pass through the holes of the cribriform plate.'],
    sph: ['Sphenoid: wings and sella turcica', 'The keystone of the cranial base. The pituitary gland sits in the sella turcica.'],
    tem: ['Temporal bone: squamous and petrous parts', 'The petrous part houses the middle and inner ear.'],
    par: ['Parietal bone', 'Forms the roof and side walls of the skull.'],
    occ: ['Occipital bone', 'Surrounds the foramen magnum and forms much of the posterior cranial fossa.'],
    optic: ['Optic canal', 'Optic nerve and ophthalmic artery.'],
    sof: ['Superior orbital fissure', 'Cranial nerves III, IV, V1, VI and ophthalmic veins.'],
    rot: ['Foramen rotundum', 'Maxillary nerve (V2).'],
    ova: ['Foramen ovale', 'Mandibular nerve (V3).'],
    spi: ['Foramen spinosum', 'Middle meningeal vessels.'],
    lac: ['Foramen lacerum', 'Filled with cartilage in life.'],
    iam: ['Internal acoustic meatus', 'Cranial nerves VII and VIII.'],
    jug: ['Jugular foramen', 'Cranial nerves IX, X, XI and the start of the internal jugular vein.'],
    hyp: ['Hypoglossal canal', 'Cranial nerve XII.'],
    mag: ['Foramen magnum', 'Medulla and spinal cord, vertebral arteries and the spinal roots of cranial nerve XI.']
  };

  /* ---- drawing: superior view, front upar, viewBox 400 x 500 ------------- */
  var OUT = 'M200 14C292 14 350 82 366 170C382 232 386 292 368 350C346 432 282 486 200 486' +
            'C118 486 54 432 32 350C14 292 18 232 34 170C50 82 108 14 200 14Z';
  var IN = 'M200 36C280 36 332 94 347 175C361 234 365 290 349 344C328 416 271 464 200 464' +
           'C129 464 72 416 51 344C35 290 39 234 53 175C68 94 120 36 200 36Z';

  function p(k, d, extra) {
    return '<path data-k="' + k + '" d="' + d + '" fill="' + C[k] + '" stroke="#5a4630" stroke-width="1.2" ' +
           'stroke-linejoin="round" ' + (extra || '') + '/>';
  }
  function hole(k, cx, cy, rx, ry, rot) {
    return '<ellipse data-k="' + k + '" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry +
           '" transform="rotate(' + (rot || 0) + ' ' + cx + ' ' + cy + ')" fill="#05090c" stroke="#fff4" stroke-width="1"/>';
  }
  function line(d, color, w) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w +
           '" stroke-linecap="round" pointer-events="none"/>';
  }
  function both(s) { return s + '<g transform="translate(400 0) scale(-1 1)">' + s + '</g>'; }

  function drawing() {
    var s = '<svg viewBox="0 0 400 500" role="img" aria-label="Cranial base, superior view">';
    s += '<defs><clipPath id="sxIn"><path d="' + IN + '"/></clipPath>' +
         '<clipPath id="sxOut"><path d="' + OUT + '"/></clipPath>' +
         '<radialGradient id="sxShade" cx="50%" cy="50%" r="55%">' +
         '<stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>';

    /* cut rim of the vault */
    s += '<g clip-path="url(#sxOut)">' + p('par', OUT) +
         p('fro', 'M0 0H400V150L200 110L0 150Z') +
         p('occ', 'M0 500V420L75 388L200 420L325 388L400 420V500Z') + '</g>';

    /* floor */
    s += '<g clip-path="url(#sxIn)">';
    s += p('occ', IN);
    s += p('fro', 'M0 0H400V188C330 172 270 190 200 190C130 190 70 172 0 188Z');
    s += both(
      /* parietal strip */
      p('par', 'M400 250L352 262C354 300 348 340 322 388L400 420Z') +
      /* temporal: squama + petrous pyramid */
      p('tem', 'M352 215C318 232 298 250 280 262C255 262 232 254 217 250L214 266C232 290 250 312 268 334C292 356 318 372 336 378C356 340 362 270 352 215Z') +
      /* greater wing */
      p('sph', 'M200 200H262C296 190 326 184 356 182C358 205 352 225 345 236C322 246 298 268 282 284C268 290 250 278 236 268L214 262L200 258Z') +
      /* lesser wing */
      p('sph', 'M200 178C232 176 262 184 292 180C316 176 336 172 352 170C330 188 300 192 272 198C252 202 238 212 224 214L200 214Z')
    );
    /* sphenoid body + sella */
    s += p('sph', 'M172 184C188 176 212 176 228 184L230 252C216 262 184 262 170 252Z');
    s += '<ellipse cx="200" cy="224" rx="17" ry="13" fill="#b8963a" pointer-events="none"/>';
    s += line('M183 241Q200 247 217 241', '#7d6425', 6) + line('M184 208Q200 202 216 208', '#7d6425', 3);
    /* ethmoid */
    s += p('eth', 'M200 70C214 74 220 100 221 130L218 180C206 186 194 186 182 180L179 130C180 100 186 74 200 70Z');
    s += line('M200 84V132', '#7a3f76', 7) + line('M200 40V70', '#2f6f93', 4);
    for (var y = 112; y <= 172; y += 12) [-13, -7, 7, 13].forEach(function (dx) {
      s += '<circle cx="' + (200 + dx) + '" cy="' + y + '" r="1.9" fill="#4a1f48" pointer-events="none"/>';
    });
    /* relief: petrous crest, sinus grooves, crests */
    s += both(
      line('M218 252C248 276 290 314 340 350', '#7e2f28', 7) +
      line('M218 251C248 274 290 311 340 347', '#f0a79c', 1.6) +
      line('M340 364C300 372 310 334 258 334', '#9a5a26', 9) +
      line('M340 370C300 398 260 430 208 430', '#9a5a26', 8) +
      line('M262 276C290 268 310 246 340 228', '#8c3a32', 2) +
      line('M232 100C270 96 300 130 312 156M246 70C262 82 268 96 270 112', '#4a8cb3', 2)
    );
    s += line('M200 414V464', '#f3c08f', 5);
    s += '<path d="' + IN + '" fill="url(#sxShade)" pointer-events="none"/></g>';
    s += '<path d="' + IN + '" fill="none" stroke="#f3ead8" stroke-width="2.5" pointer-events="none"/>';

    /* foramina */
    s += hole('mag', 200, 368, 31, 40);
    s += both(
      hole('optic', 221, 199, 6.5, 6.5) + hole('sof', 246, 205, 17, 4, -24) +
      hole('rot', 233, 229, 5.5, 5.5) + hole('ova', 249, 252, 9, 6, 38) +
      hole('spi', 263, 267, 4, 4) + hole('lac', 224, 263, 8, 5.5, 40) +
      hole('iam', 262, 306, 7, 4, 42) + hole('jug', 250, 335, 13, 7.5, 40) +
      hole('hyp', 240, 358, 5, 5)
    );
    return s + '</svg>';
  }

  /* ---- 3D cranial base --------------------------------------------------- */
  /* plate coordinates are the 400 x 500 drawing; 3D: x = side, y = up, z = back */
  function X(x) { return (x - 200) / 100; }
  function Z(y) { return (y - 250) / 100; }
  function smooth(a, b, v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function seg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  function relief(x, y) {
    var ax = Math.abs(x - 200);
    var h = -0.34 + 0.30 * (1 - smooth(280, 345, y + ax * -0.25)) + 0.24 * (1 - smooth(176, 204, y - ax * 0.08));
    h += 0.20 * Math.max(0, 1 - seg(200 + ax, y, 218, 252, 340, 348) / 16);          /* petrous ridge */
    h -= 0.12 * Math.exp(-(ax * ax) / 240 - Math.pow(y - 224, 2) / 200);             /* sella */
    h += 0.10 * Math.exp(-(ax * ax) / 300 - Math.pow(y - 246, 2) / 30);              /* dorsum sellae */
    h += 0.16 * Math.exp(-(ax * ax) / 20 - Math.pow(y - 108, 2) / 500);              /* crista galli */
    var r = Math.hypot(ax / 170, (y - 250) / 236);
    return h + 0.42 * smooth(0.72, 1, r);
  }

  var OUTER_COL = { max: '#b59ad6', pal: '#8fc7b5', zyg: '#d9a3b5', sph: C.sph, tem: C.tem, occ: C.occ, vom: '#c98bc4' };
  var PUNCH_BOTH = ['mag', 'ova', 'spi', 'lac', 'jug', 'hyp'];
  var OUTER_HOLES = [['car', 262, 300, 7, 6], ['smf', 303, 327, 4, 4], ['inc', 200, 62, 4, 6], ['gpf', 232, 138, 4, 5]];

  var INFO3D = {
    max: ['Maxilla: palatine process', 'Forms the front of the hard palate and holds the upper teeth.'],
    pal: ['Palatine bone', 'Forms the back of the hard palate.'],
    zyg: ['Zygomatic bone and arch', 'Forms the cheek prominence.'],
    vom: ['Vomer', 'Lower back part of the nasal septum.'],
    con: ['Occipital condyles', 'Sit on the atlas and allow nodding of the head.'],
    mas: ['Mastoid process', 'Gives attachment to the sternocleidomastoid muscle.'],
    sty: ['Styloid process', 'Gives attachment to muscles and ligaments of the tongue and pharynx.'],
    pte: ['Pterygoid plates', 'Give attachment to the pterygoid muscles.'],
    eop: ['External occipital protuberance', 'The bump felt at the back of the head.'],
    tee: ['Upper teeth', 'Set in the alveolar process of the maxilla.'],
    car: ['Carotid canal', 'Internal carotid artery.'],
    smf: ['Stylomastoid foramen', 'Facial nerve (VII) leaves the skull here.'],
    inc: ['Incisive foramen', 'Nasopalatine nerve.'],
    gpf: ['Greater palatine foramen', 'Greater palatine nerve and vessels.']
  };

  /* drawing elements as canvas paths, top-most last */
  function shapes() {
    var doc = new DOMParser().parseFromString(drawing().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml');
    return Array.prototype.map.call(doc.querySelectorAll('[data-k]'), function (n) {
      var path = new Path2D(), mirror = false, clips = [];
      for (var q = n.parentNode; q && q.getAttribute; q = q.parentNode) {
        if (q.getAttribute('transform')) mirror = true;
        var c = q.getAttribute('clip-path');
        if (c) clips.push(c.indexOf('sxIn') > -1 ? IN : OUT);
      }
      var m = new DOMMatrix(mirror ? [-1, 0, 0, 1, 400, 0] : [1, 0, 0, 1, 0, 0]);
      if (n.nodeName === 'path') path.addPath(new Path2D(n.getAttribute('d')), m);
      else {
        var e = new Path2D(), rot = /rotate\((\S+)/.exec(n.getAttribute('transform'));
        e.ellipse(+n.getAttribute('cx'), +n.getAttribute('cy'), +n.getAttribute('rx'), +n.getAttribute('ry'),
                  (rot ? +rot[1] : 0) * Math.PI / 180, 0, Math.PI * 2);
        /* a hole's own rotate() is not a mirror */
        mirror = !!(n.parentNode.getAttribute && n.parentNode.getAttribute('transform'));
        path.addPath(e, new DOMMatrix(mirror ? [-1, 0, 0, 1, 400, 0] : [1, 0, 0, 1, 0, 0]));
      }
      return { k: n.getAttribute('data-k'), path: path, hole: n.nodeName === 'ellipse', clips: clips.map(function (d) { return new Path2D(d); }) };
    });
  }

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function punch(g, list, keys) {
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    list.forEach(function (s) { if (s.hole && (!keys || keys.indexOf(s.k) > -1)) g.fill(s.path); });
    g.restore();
  }

  /* outer (under) surface, same coordinates as the inner drawing */
  function outerShapes(inner) {
    var list = [];
    function add(k, d) {
      list.push({ k: k, path: new Path2D(d) });
      var m = new Path2D(); m.addPath(new Path2D(d), new DOMMatrix([-1, 0, 0, 1, 400, 0])); list.push({ k: k, path: m });
    }
    add('occ', 'M0 0H200V500H0Z');
    add('tem', 'M200 262L268 232L400 205V370L300 372L228 300Z');
    add('sph', 'M200 150L262 150L400 135V205L268 232L222 268L200 262Z');
    add('zyg', 'M400 60L300 75L318 150L400 160Z');
    add('max', 'M200 0H330L300 75L318 150L262 150L200 128Z');
    add('pal', 'M200 122L248 132L240 162L200 156Z');
    add('vom', 'M200 156L212 162L206 228L200 234Z');
    inner.forEach(function (s) { if (s.hole && PUNCH_BOTH.indexOf(s.k) > -1) list.push(s); });
    OUTER_HOLES.forEach(function (h) {
      (h[1] === 200 ? [200] : [h[1], 400 - h[1]]).forEach(function (cx) {
        var p2 = new Path2D(); p2.ellipse(cx, h[2], h[3], h[4], 0, 0, Math.PI * 2);
        list.push({ k: h[0], path: p2, hole: true, dark: true });
      });
    });
    return list;
  }

  function outerTexture(list) {
    var c = canvas(800, 1000), g = c.getContext('2d');
    g.scale(2, 2); g.clip(new Path2D(OUT));
    g.lineWidth = 1.2; g.strokeStyle = '#5a4630';
    list.forEach(function (s) {
      if (s.hole) return;
      g.fillStyle = OUTER_COL[s.k]; g.fill(s.path); g.stroke(s.path);
    });
    g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = '#8f5420';           /* nuchal lines and crest */
    ['M75 390Q140 440 200 425Q260 440 325 390', 'M120 372Q160 402 200 395Q240 402 280 372', 'M200 410V470']
      .forEach(function (d) { g.stroke(new Path2D(d)); });
    punch(g, list.filter(function (s) { return !s.dark; }), PUNCH_BOTH);
    g.fillStyle = '#10161a';
    list.forEach(function (s) { if (s.dark) g.fill(s.path); });
    return c;
  }

  function build3D(T, inner, innerImg) {
    var root = new T.Group(), model = new T.Group(), pickable = [];
    var cap = new T.Group(), brain = new T.Group();
    model.position.set(0, 0.05, 0); root.add(model); model.add(cap, brain);

    var tc = canvas(800, 1000), g = tc.getContext('2d');
    g.drawImage(innerImg, 0, 0, 800, 1000);
    g.scale(2, 2); punch(g, inner);
    var ol = outerShapes(inner);

    /* outline radius for each angle, found on the drawing outline */
    var probe = canvas(1, 1).getContext('2d'), outline = new Path2D(OUT), N = 160, R = 70, rad = [], i, j;
    for (i = 0; i < N; i++) {
      var a = i / N * Math.PI * 2, lo = 0, hi = 300;
      for (j = 0; j < 20; j++) {
        var mid = (lo + hi) / 2;
        if (probe.isPointInPath(outline, 200 + mid * Math.cos(a), 250 + mid * Math.sin(a))) lo = mid; else hi = mid;
      }
      rad.push(lo);
    }
    function sheet(offset, map, side, name) {
      var pos = [], uv = [], idx = [];
      for (j = 0; j <= R; j++) for (i = 0; i < N; i++) {
        var a = i / N * Math.PI * 2, r = rad[i] * j / R, x = 200 + r * Math.cos(a), y = 250 + r * Math.sin(a);
        pos.push(X(x), relief(x, y) + offset, Z(y)); uv.push(x / 400, 1 - y / 500);
      }
      for (j = 0; j < R; j++) for (i = 0; i < N; i++) {
        var p0 = j * N + i, p1 = j * N + (i + 1) % N, q0 = p0 + N, q1 = p1 + N;
        idx.push(p0, p1, q1, p0, q1, q0);       /* faces up */
      }
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx); geo.computeVertexNormals();
      var tex = new T.CanvasTexture(map); tex.anisotropy = 4;
      var mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ map: tex, side: side, alphaTest: 0.5 }));
      mesh.userData.side = name; model.add(mesh); pickable.push(mesh);
    }
    sheet(0, tc, T.FrontSide, 'in');
    sheet(-0.14, outerTexture(ol), T.BackSide, 'out');

    /* cut edge of the skull joining the two surfaces */
    var wp = [], wi = [];
    for (i = 0; i < N; i++) {
      var b = i / N * Math.PI * 2, ex = 200 + rad[i] * Math.cos(b), ey = 250 + rad[i] * Math.sin(b), top = relief(ex, ey);
      wp.push(X(ex), top, Z(ey), X(ex), top - 0.14, Z(ey));
      var u = i * 2, v = (i + 1) % N * 2;
      wi.push(u, u + 1, v + 1, u, v + 1, v);
    }
    var wg = new T.BufferGeometry();
    wg.setAttribute('position', new T.Float32BufferAttribute(wp, 3)); wg.setIndex(wi); wg.computeVertexNormals();
    model.add(new T.Mesh(wg, new T.MeshLambertMaterial({ color: 0xe9dcc0, side: T.DoubleSide })));

    /* projections on the outer side */
    function solid(k, geo, color, x, y, depth, rx, ry, rz, sx, sy, sz) {
      var m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: color }));
      m.position.set(X(x), relief(x, y) - 0.14 - depth, Z(y));
      m.rotation.set(rx || 0, ry || 0, rz || 0); m.scale.set(sx || 1, sy || 1, sz || 1);
      m.userData.k = k; model.add(m); pickable.push(m); return m;
    }
    var ball = new T.SphereGeometry(1, 20, 14);
    [-1, 1].forEach(function (s) {
      solid('con', ball, 0xf0b070, 200 + s * 39, 360, 0.03, 0, s * 0.4, 0, 0.09, 0.09, 0.19);
      solid('mas', new T.ConeGeometry(0.15, 0.42, 16), 0xd9685c, 200 + s * 130, 320, 0.17, Math.PI);
      solid('sty', new T.ConeGeometry(0.035, 0.46, 10), 0xe8d7c2, 200 + s * 95, 308, 0.2, Math.PI + 0.35);
      solid('pte', new T.BoxGeometry(0.04, 0.34, 0.22), 0xf2d97a, 200 + s * 21, 188, 0.15, 0, s * 0.2);
      solid('pte', new T.BoxGeometry(0.04, 0.27, 0.2), 0xf2d97a, 200 + s * 39, 193, 0.12, 0, s * 0.5);
      var curve = new T.CatmullRomCurve3([[128, 120, -0.1], [172, 175, -0.14], [176, 240, -0.1], [140, 285, 0]].map(function (p) {
        var x = 200 + s * p[0]; return new T.Vector3(X(x), p[2] - 0.1, Z(p[1]));
      }));
      var arch = new T.Mesh(new T.TubeGeometry(curve, 30, 0.055, 10, false), new T.MeshLambertMaterial({ color: 0xd9a3b5 }));
      arch.userData.k = 'zyg'; model.add(arch); pickable.push(arch);
    });
    solid('eop', ball, 0xf0b070, 200, 424, 0, 0, 0, 0, 0.09, 0.07, 0.09);
    for (i = 0; i < 14; i++) {                              /* dental arch */
      var t = Math.PI * (0.04 + 0.92 * i / 13);
      var tx = 200 - 66 * Math.cos(t), ty = 150 - 100 * Math.sin(t);
      solid('tee', new T.BoxGeometry(0.11, 0.17, 0.11), 0xf7f3e8, tx, ty, 0.09, 0, t);
    }

    /* skull cap: see-through vault over the base */
    var cp = [], cc = [], ci = [], H = 24;
    for (j = 0; j <= H; j++) for (i = 0; i < N; i++) {
      var an = i / N * Math.PI * 2, el = j / H * Math.PI / 2, k = Math.cos(el);
      var bx = 200 + rad[i] * Math.cos(an), by = 250 + rad[i] * Math.sin(an);
      var cx = 200 + (bx - 200) * k, cy = 250 + (by - 250) * k;
      cp.push(X(cx), relief(bx, by) * k + 1.75 * Math.sin(el), Z(cy));
      var col = new T.Color(cy < 190 ? C.fro : cy > 395 ? C.occ : C.par); cc.push(col.r, col.g, col.b);
    }
    for (j = 0; j < H; j++) for (i = 0; i < N; i++) {
      var c0 = j * N + i, c1 = j * N + (i + 1) % N;
      ci.push(c0, c1 + N, c1, c0, c0 + N, c1 + N);
    }
    var cg = new T.BufferGeometry();
    cg.setAttribute('position', new T.Float32BufferAttribute(cp, 3));
    cg.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
    cg.setIndex(ci); cg.computeVertexNormals();
    cap.add(new T.Mesh(cg, new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide })));

    /* brain in its place (simplified shape) */
    function lobe(x, y, z, sx, sy, sz, color, fold) {
      var geo = new T.SphereGeometry(1, 64, 48), at = geo.attributes.position, v = new T.Vector3();
      for (var q = 0; q < at.count; q++) {
        v.fromBufferAttribute(at, q);
        var f = fold === 'cb' ? 1 + 0.03 * Math.sin(v.y * 40)
          : 1 + 0.035 * Math.sin(v.x * 9 + 3 * Math.sin(v.z * 7)) * Math.sin(v.y * 10 + 2 * Math.sin(v.x * 6)) + 0.02 * Math.sin(v.z * 17 + v.y * 9);
        at.setXYZ(q, v.x * f, v.y * f, v.z * f);
      }
      geo.computeVertexNormals();
      var m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: color }));
      m.position.set(x, y, z); m.scale.set(sx, sy, sz); brain.add(m);
    }
    [-1, 1].forEach(function (s) {
      lobe(s * 0.59, 0.82, -0.25, 0.57, 0.68, 1.6, 0xe6a9a6);          /* hemisphere */
      lobe(s * 0.87, 0.38, -0.05, 0.42, 0.34, 0.72, 0xdf9d9b);         /* temporal lobe */
      lobe(s * 0.43, 0.07, 1.38, 0.52, 0.31, 0.5, 0xc98580, 'cb');     /* cerebellum */
    });
    var stem = new T.CatmullRomCurve3([new T.Vector3(0, 0.55, 0.15), new T.Vector3(0, 0.1, 0.75), new T.Vector3(0, -0.35, 1.1), new T.Vector3(0, -1, 1.22)]);
    brain.add(new T.Mesh(new T.TubeGeometry(stem, 30, 0.17, 14, false), new T.MeshLambertMaterial({ color: 0xd8b49c })));
    cap.visible = brain.visible = false;

    return { root: root, cap: cap, brain: brain, pickable: pickable, outer: ol };
  }

  function start3D(box, info, bar, say) {
    var T = window.THREE, renderer;
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    var cv = renderer.domElement;
    cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
    cv.setAttribute('aria-label', '3D cranial base. Drag to rotate, pinch to zoom.');
    box.appendChild(cv);

    var scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 100), ray = new T.Raycaster();
    scene.add(new T.HemisphereLight(0xffffff, 0x777066, 0.95));
    var sun = new T.DirectionalLight(0xffffff, 0.35); sun.position.set(2, 3, 5); scene.add(sun);

    var dead = false, m = null, zoom = 1, anim = 0, inner = shapes();
    var AX = new T.Vector3(1, 0, 0), AY = new T.Vector3(0, 1, 0), AZ = new T.Vector3(0, 0, 1);
    function q(axis, a) { return new T.Quaternion().setFromAxisAngle(axis, a); }
    var VIEWS = {
      'Inner side': q(AX, Math.PI / 2),
      'Outer side': q(AZ, Math.PI).multiply(q(AX, -Math.PI / 2)),
      'Side': q(AX, 0.12).multiply(q(AY, -Math.PI / 2))
    };

    function draw() {
      if (dead || !m) return;
      var w = box.clientWidth || 1, h = box.clientHeight || 1;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      var half = Math.tan(17.5 * Math.PI / 180);
      cam.position.set(0, 0, Math.max(2.55 / (half * cam.aspect), 2.7 / half) * zoom);
      renderer.render(scene, cam);
    }
    function turnTo(target) {
      cancelAnimationFrame(anim);
      (function step() {
        m.root.quaternion.slerp(target, 0.22);
        if (m.root.quaternion.angleTo(target) > 0.01) anim = requestAnimationFrame(step);
        else m.root.quaternion.copy(target);
        draw();
      })();
    }

    function button(label, fn) {
      var b = el('button', 'sx-chip', label); b.type = 'button'; b.onclick = function () { fn(b); }; bar.appendChild(b); return b;
    }

    var probe = canvas(1, 1).getContext('2d');
    function find(list, x, y) {
      var i, s;
      probe.lineWidth = 9;
      for (i = list.length - 1; i >= 0; i--) {             /* small openings get a wider target */
        s = list[i];
        if (s.hole && (probe.isPointInPath(s.path, x, y) || probe.isPointInStroke(s.path, x, y))) return s.k;
      }
      for (i = list.length - 1; i >= 0; i--) {
        s = list[i];
        if (probe.isPointInPath(s.path, x, y) && (s.clips || []).every(function (c) { return probe.isPointInPath(c, x, y); })) return s.k;
      }
    }
    function tap(e) {
      var r = cv.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
      var hits = ray.intersectObjects(m.pickable);
      for (var i = 0; i < hits.length; i++) {
        var h = hits[i], k = h.object.userData.k;
        if (!k) {
          var x = h.uv.x * 400, y = (1 - h.uv.y) * 500;
          k = find(h.object.userData.side === 'in' ? inner : m.outer, x, y);
        }
        if (k) { say(k); return; }
      }
    }

    var pts = new Map(), moved = 0, pinch = 0;
    function spread() { var a = Array.from(pts.values()); return a.length < 2 ? 0 : Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
    cv.addEventListener('pointerdown', function (e) {
      cancelAnimationFrame(anim);
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) moved = 0; else moved = 99;
      pinch = spread();
    });
    cv.addEventListener('pointermove', function (e) {
      var p = pts.get(e.pointerId); if (!p || !m) return;
      var dx = e.clientX - p[0], dy = e.clientY - p[1];
      p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 1) m.root.quaternion.premultiply(q(AY, dx * 0.01)).premultiply(q(AX, dy * 0.01));
      else { var d = spread(); if (pinch && d) zoom = Math.max(0.45, Math.min(1.8, zoom * pinch / d)); pinch = d; }
      draw();
    });
    function up(e) {
      if (e.type === 'pointerup' && pts.size === 1 && moved < 8 && m) tap(e);
      pts.delete(e.pointerId); pinch = 0;
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) {
      e.preventDefault(); zoom = Math.max(0.45, Math.min(1.8, zoom * (1 + e.deltaY * 0.001))); draw();
    }, { passive: false });

    var img = new Image();
    img.onload = function () {
      if (dead) return;
      m = build3D(T, inner, img); scene.add(m.root);
      m.root.quaternion.copy(VIEWS['Inner side']);
      Object.keys(VIEWS).forEach(function (name) { button(name, function () { zoom = 1; turnTo(VIEWS[name]); }); });
      [['Brain', m.brain], ['Skull cap', m.cap]].forEach(function (t) {
        button(t[0], function (b) {
          t[1].visible = !t[1].visible; b.setAttribute('aria-pressed', t[1].visible); draw();
        }).setAttribute('aria-pressed', 'false');
      });
      draw();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(drawing().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" '));

    window.addEventListener('resize', draw);
    var ro = window.ResizeObserver ? new ResizeObserver(draw) : null;
    if (ro) ro.observe(box);

    return function dispose() {
      dead = true; cancelAnimationFrame(anim);
      window.removeEventListener('resize', draw); if (ro) ro.disconnect();
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
      });
      renderer.dispose(); renderer.forceContextLoss();
    };
  }

  function renderBase(box, info, bar) {
    function say(k) {
      var t = INFO[k] || INFO3D[k];
      info.replaceChildren(el('b', '', t[0]), el('span', '', t[1]));
    }
    info.replaceChildren(el('b', '', 'Drag to rotate, tap a part'),
                         el('span', '', 'Use two fingers to zoom. Turn on Brain to see what rests on this base.'));
    if (window.THREE) {
      try { return start3D(box, info, bar, say); }
      catch (err) { console.error('[skull] 3D view unavailable', err); box.replaceChildren(); }
    }
    box.innerHTML = drawing();                               /* flat fallback */
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-k]');
      if (t) say(t.getAttribute('data-k'));
    });
  }

  var ICONS = {
    base: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="8" ry="10"/><ellipse cx="12" cy="15" rx="2.2" ry="2.8"/><path d="M4.5 9Q12 12 19.5 9"/></svg>',
    brain: '<svg viewBox="0 0 24 24"><path d="M12 5C10 2.5 6 4 6.5 7C3.500 8 3 12 5.5 13.5C4.5 17 8 20 12 18C16 20 19.500 17 18.500 13.500C21 12 20.500 8 17.500 7C18 4 14 2.500 12 5V18"/></svg>'
  };

  var SLOTS = {
    base: { title: 'Cranial base', render: renderBase },
    brain: { title: 'Coronal section of the face', render: renderFace }
  };

  /* the coronal section is its own page in public/sections */
  function renderFace(body, info) {
    var f = el('iframe');
    f.title = 'Coronal section of the face';
    f.style.cssText = 'width:100%;height:100%;border:0';
    f.onload = function () {                     /* the panel already has a title */
      var h = f.contentDocument && f.contentDocument.querySelector('header');
      if (h) h.style.display = 'none';
    };
    f.src = 'sections/coronal-face.html?live=' + (window.AtlasModes && AtlasModes.isLive() ? '1' : '0');
    info.style.display = 'none';
    body.appendChild(f);
  }

  var CSS =
    '.sx-rail{position:absolute;left:10px;top:50%;transform:translateY(-50%);z-index:30;display:flex;flex-direction:column;gap:10px}' +
    '.sx-btn{width:48px;height:48px;padding:11px;border-radius:14px;border:1px solid #24343a;background:#0b1418;color:#dce8ea;cursor:pointer}' +
    '.sx-btn svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}' +
    '.sx-btn:focus-visible{outline:2px solid #6cc5c0}' +
    '.sx-panel{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;overflow:hidden;background:#05090c;color:#e6eef0;box-sizing:border-box;padding:8px;font:14px/1.4 system-ui,sans-serif;touch-action:manipulation}' +
    '.sx-bar{flex:none;display:flex;flex-wrap:wrap;gap:4px;padding-top:6px}' +
    '.sx-chip{min-height:36px;padding:0 8px;border-radius:10px;border:1px solid #24343a;background:#0b1418;color:#dce8ea;font:13px system-ui,sans-serif}' +
    '.sx-chip[aria-pressed="true"]{background:#1d4a47;border-color:#6cc5c0}' +
    '.sx-head{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:600}' +
    '.sx-close{width:40px;height:40px;flex:none;border-radius:12px;border:1px solid #24343a;background:#0b1418;color:inherit;font-size:20px}' +
    '.sx-body{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '.sx-body>svg{width:100%;height:100%}' +
    '.sx-body [data-k]{cursor:pointer}' +
    '.sx-info{flex:none;min-height:58px;max-height:30%;overflow:auto;border-top:1px solid #1b282d;padding-top:6px}' +
    '.sx-info b{display:block}.sx-info span{color:#a9bcc2;font-size:13px}';

  var host = null, rail = null, panel = null, oldPosition = '';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var cleanup = null;
  function close() {
    if (cleanup) { cleanup(); cleanup = null; }
    if (panel) { panel.remove(); panel = null; }
  }

  function open(name) {
    if (!host) return;
    close();
    var slot = SLOTS[name];
    panel = el('div', 'sx-panel');
    var head = el('div', 'sx-head'), x = el('button', 'sx-close', '×');
    x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close;
    head.append(el('span', '', slot.title), x);
    var body = el('div', 'sx-body'), info = el('div', 'sx-info');
    var bar = el('div', 'sx-bar');
    panel.append(head, bar, body, info);
    ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'click'].forEach(function (ev) {
      panel.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    host.appendChild(panel);
    if (slot.render) cleanup = slot.render(body, info, bar) || null;
    else body.textContent = 'The brain interior will be added here.';
  }

  function unmount() {
    close();
    if (rail) rail.remove();
    if (host) host.style.position = oldPosition;
    rail = host = null;
  }

  function mount(target) {
    unmount();
    if (!target) return;
    host = target;
    oldPosition = host.style.position;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    if (!document.getElementById('sx-css')) {
      var st = el('style', '', CSS); st.id = 'sx-css';
      document.head.appendChild(st);
    }
    rail = el('div', 'sx-rail');
    Object.keys(SLOTS).forEach(function (name) {
      var b = el('button', 'sx-btn');
      b.type = 'button';
      b.setAttribute('aria-label', SLOTS[name].title);
      b.innerHTML = ICONS[name];
      b.addEventListener('click', function (e) { e.stopPropagation(); open(name); });
      b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      rail.appendChild(b);
    });
    host.appendChild(rail);
  }

  window.SkullCross = {
    mount: mount,
    unmount: unmount,
    open: open,
    close: close,
    setSlot: function (name, fn) { if (SLOTS[name]) SLOTS[name].render = fn; }
  };
})();
