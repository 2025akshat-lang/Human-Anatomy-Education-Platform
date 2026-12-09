/* ============================================================================
 * Skull & cranial base  —  standalone section module
 * Split out of public/human-atlas-3d.html so it can be iterated on in isolation.
 *
 * Entry point:  window.SkullSection(ctx)
 *   ctx = { T, add, part, tube, lab }
 *     T    - THREE namespace
 *     add  - (geo, color, x, y, z, opts, partObj) => THREE.Mesh
 *     part - (name, info, chip, variant) => part object (feeds the chip bar)
 *     tube - (points, radius, color, partObj, opacity) => THREE.Mesh
 *     lab  - ([[text,[x,y,z]], ...], cssColor) => adds HTML labels
 *
 * Needs public/vendor/earcut.min.js loaded first (global `earcut`).
 *
 * Geometry is parametric, not primitive-soup:
 *   - vault        : displaced ellipsoid shell with real thickness (outer table
 *                    + diploe + inner table) and a closed cut rim
 *   - cranial base : one continuous height-field slab with the three fossae
 *                    stepped into it
 *   - foramina     : real through-holes, cut by triangulating the base outline
 *                    with hole contours (earcut) and walling each hole
 *   - petrous ridge, pterygoid plates, orbital funnels, crista galli, condyles:
 *     lofted along splines with per-station profiles
 *   - sutures      : 22-point noisy splines, not 3-point arcs
 * ==========================================================================*/
(function () {
  'use strict';

  var TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ======================= quality knobs ================================= */
  var Q = {
    vaultU: 88, vaultV: 30,   // vault azimuth / polar segments
    loftRing: 14,             // vertices per lofted cross-section
    holeSeg: 14,              // facets per foramen wall
    strutSeg: 6               // facets per diploe trabecula
  };

  function buildSkullSection(ctx) {
    var T = ctx.T, add = ctx.add, part = ctx.part, tube = ctx.tube, lab = ctx.lab;
    var earcut = window.earcut;
    var F32 = T.Float32BufferAttribute;
    var Vector3 = T.Vector3;

    /* ======================= mesh accumulator ============================ */
    function MB() { this.p = []; this.i = []; this.n = 0; }
    MB.prototype.v = function (x, y, z) { this.p.push(x, y, z); return this.n++; };
    MB.prototype.tri = function (a, b, c) { this.i.push(a, b, c); };
    MB.prototype.quad = function (a, b, c, d) { this.i.push(a, b, c, a, c, d); };
    MB.prototype.volume = function () {
      var p = this.p, ix = this.i, vol = 0;
      for (var k = 0; k < ix.length; k += 3) {
        var a = ix[k] * 3, b = ix[k + 1] * 3, c = ix[k + 2] * 3;
        vol += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1])
          - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c])
          + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
      }
      return vol / 6;
    };
    MB.prototype.outward = function () {
      if (this.volume() < 0) {
        for (var k = 0; k < this.i.length; k += 3) {
          var t = this.i[k + 1]; this.i[k + 1] = this.i[k + 2]; this.i[k + 2] = t;
        }
      }
      return this;
    };
    MB.prototype.geo = function () {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new F32(this.p, 3));
      g.setIndex(this.i);
      g.computeVertexNormals();
      return g;
    };

    /* ======================= loft helpers =============================== */
    function centroid(ring) {
      var s = [0, 0, 0];
      for (var i = 0; i < ring.length; i++) { s[0] += ring[i][0]; s[1] += ring[i][1]; s[2] += ring[i][2]; }
      return [s[0] / ring.length, s[1] / ring.length, s[2] / ring.length];
    }
    function loft(rings, capA, capB) {
      var mb = new MB(), rows = [], n = rings[0].length, i, j;
      for (i = 0; i < rings.length; i++) {
        var r = [];
        for (j = 0; j < n; j++) r.push(mb.v(rings[i][j][0], rings[i][j][1], rings[i][j][2]));
        rows.push(r);
      }
      for (i = 0; i < rings.length - 1; i++) {
        for (j = 0; j < n; j++) {
          var j2 = (j + 1) % n;
          mb.quad(rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j]);
        }
      }
      if (capA) {
        var ca = centroid(rings[0]), ci = mb.v(ca[0], ca[1], ca[2]);
        for (j = 0; j < n; j++) mb.tri(ci, rows[0][(j + 1) % n], rows[0][j]);
      }
      if (capB) {
        var cb = centroid(rings[rings.length - 1]), cj = mb.v(cb[0], cb[1], cb[2]);
        var last = rows[rings.length - 1];
        for (j = 0; j < n; j++) mb.tri(cj, last[j], last[(j + 1) % n]);
      }
      return mb.outward();
    }
    /* rings swept along a Catmull-Rom curve; prof(t) -> [radiusN, radiusB] */
    function curveRings(pts, stations, prof, ringN) {
      var n = ringN || Q.loftRing;
      var curve = new T.CatmullRomCurve3(pts.map(function (p) { return new Vector3(p[0], p[1], p[2]); }));
      var fr = curve.computeFrenetFrames(stations, false), rings = [];
      for (var i = 0; i <= stations; i++) {
        var t = i / stations;
        var p = curve.getPoint(t);
        var N = fr.normals[Math.min(i, stations - 1)];
        var B = fr.binormals[Math.min(i, stations - 1)];
        var pr = prof(t), ring = [];
        for (var j = 0; j < n; j++) {
          var a = j / n * TAU;
          var cn = Math.cos(a) * pr[0], sn = Math.sin(a) * pr[1];
          ring.push([p.x + cn * N.x + sn * B.x, p.y + cn * N.y + sn * B.y, p.z + cn * N.z + sn * B.z]);
        }
        rings.push(ring);
      }
      return rings;
    }
    /* thin capped prism between two points - cheap strut */
    function strut(p0, p1, r) {
      var d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
      var L = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || 1;
      var ax = [d[0] / L, d[1] / L, d[2] / L];
      var up = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      var u = [ax[1] * up[2] - ax[2] * up[1], ax[2] * up[0] - ax[0] * up[2], ax[0] * up[1] - ax[1] * up[0]];
      var ul = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]) || 1;
      u = [u[0] / ul, u[1] / ul, u[2] / ul];
      var w = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]];
      var rings = [];
      [0, 0.5, 1].forEach(function (t, idx) {
        var c = [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t), lerp(p0[2], p1[2], t)];
        var rr = r * (idx === 1 ? 1.25 : 1);
        var ring = [];
        for (var j = 0; j < Q.strutSeg; j++) {
          var a = j / Q.strutSeg * TAU, ca = Math.cos(a) * rr, sa = Math.sin(a) * rr;
          ring.push([c[0] + u[0] * ca + w[0] * sa, c[1] + u[1] * ca + w[1] * sa, c[2] + u[2] * ca + w[2] * sa]);
        }
        rings.push(ring);
      });
      return loft(rings, true, true).geo();
    }

    /* ==================================================================== */
    /*  slabWithHoles - one closed slab, real through-holes                 */
    /*  outline: [[x,z],...]  holes: [{x,z,r}]  topFn(x,z) -> y             */
    /* ==================================================================== */
    function slabWithHoles(outline, holes, topFn, thickness, holeSeg) {
      var pts = [], holeIdx = [], rings = [], i, j;
      for (i = 0; i < outline.length; i++) pts.push(outline[i][0], outline[i][1]);
      var OUT_N = outline.length;
      for (i = 0; i < holes.length; i++) {
        var h = holes[i], M = h.s || holeSeg || Q.holeSeg, start = pts.length / 2;
        holeIdx.push(start);
        var sx = h.sx || 1, sz = h.sz || 1;
        for (j = 0; j < M; j++) {
          var a = -j / M * TAU;                       // clockwise: opposite the outline
          pts.push(h.x + h.r * sx * Math.cos(a), h.z + h.r * sz * Math.sin(a));
        }
        rings.push({ start: start, n: M });
      }
      var tri = earcut(pts, holeIdx.length ? holeIdx : null, 2);
      var mb = new MB(), n2 = pts.length / 2, top = [], bot = [];
      for (i = 0; i < n2; i++) {
        var x = pts[i * 2], z = pts[i * 2 + 1], y = topFn(x, z);
        top.push(mb.v(x, y, z));
        bot.push(mb.v(x, y - thickness, z));
      }
      var edges = {};
      for (i = 0; i < tri.length; i += 3) {
        var a1 = tri[i], b1 = tri[i + 1], c1 = tri[i + 2];
        if (a1 === b1 || b1 === c1 || a1 === c1) continue;
        mb.tri(top[a1], top[b1], top[c1]);
        mb.tri(bot[a1], bot[c1], bot[b1]);
        edges[a1 + '_' + b1] = (edges[a1 + '_' + b1] || 0) + 1;
        edges[b1 + '_' + c1] = (edges[b1 + '_' + c1] || 0) + 1;
        edges[c1 + '_' + a1] = (edges[c1 + '_' + a1] || 0) + 1;
      }
      /* every edge of the triangulation used once is a rim: the outer
         boundary or a hole. Wall it, so the slab closes no matter which
         contour vertices the triangulator decided to keep. */
      for (var key in edges) {
        var ab = key.split('_'), p0 = +ab[0], p1 = +ab[1];
        if (edges[p1 + '_' + p0]) continue;   // interior edge: has a twin
        mb.quad(top[p0], bot[p0], bot[p1], top[p1]);
      }
      return mb.outward().geo();
    }

    /* ======================= part list (order must not change) ========== */
    var P = [
      part('Frontal bone and anterior cranial fossa', 'Orbital plates support frontal lobes; frontal crest anchors falx cerebri. The supraorbital margin and frontal sinus are separated.', 1),
      part('Parietal bones and calvarial sutures', 'Paired parietals form the vault. Coronal, sagittal and lambdoid sutures are shown as independent seams.', 1),
      part('Temporal bones: squamous, petrous and mastoid parts', 'Petrous temporal houses middle/inner ear; carotid canal, internal acoustic meatus, jugular fossa and mastoid air-cell region are represented.', 1),
      part('Occipital bone, foramen magnum and condyles', 'Basilar, lateral and squamous parts surround the foramen magnum; condyles articulate with atlas.', 1),
      part('Sphenoid body, wings and sella turcica', 'Central cranial-base keystone with lesser/greater wings, optic canals, superior orbital fissure and pterygoid processes.', 1),
      part('Ethmoid: cribriform plate, crista galli and labyrinths', 'Perforated cribriform plate transmits olfactory fila; perpendicular plate contributes to nasal septum.', 1),
      part('Anterior cranial fossa', 'Frontal orbital plates, cribriform plate and lesser sphenoid wings support frontal lobes.', 1),
      part('Middle cranial fossa', 'Sphenoid and temporal surfaces support temporal lobes and contain major neurovascular foramina.', 1),
      part('Posterior cranial fossa', 'Deepest fossa houses cerebellum, pons and medulla.', 1),
      part('Optic canals and superior orbital fissures', 'Optic nerve and ophthalmic artery use the canal; CN III, IV, V1 and VI plus ophthalmic veins use the fissure.', 1),
      part('Foramina rotundum, ovale and spinosum', 'Transmit V2, V3 and middle meningeal vessels respectively through the sphenoid.', 1),
      part('Carotid canals, jugular foramina and hypoglossal canals', 'Internal carotid artery enters the carotid canal; CN IX-XI and jugular bulb use jugular foramen; CN XII uses hypoglossal canal.', 1),
      part('Orbits and bony walls', 'Roof, floor, medial and lateral walls converge toward the orbital apex; seven contributing bones are represented.', 1),
      part('Dura and middle meningeal artery relation', 'Middle meningeal artery grooves the inner calvaria; pterion fracture can cause extradural haematoma.', 1),
      part('Calvarial cross-section: outer table, diploe and inner table', 'Flat cranial bones have compact outer/inner tables around vascular cancellous diploe.', 1)
    ];

    var BONE = 0xe9e2cf, BONE2 = 0xdfd2b4, BONE3 = 0xcdb98f, DEEP = 0xb99f76,
      SUT = 0x775b3e, ART = 0xd8232f;

    /* ==================================================================== */
    /*  1. VAULT  - displaced ellipsoid shell with thickness                 */
    /* ==================================================================== */
    var VA = 1.24, VB = 1.03, VC = 1.46, VCY = 0.50;
    var VTH = 0.082;
    var YCUT = -0.04;

    var BUMPS = [
      [0, 0.34, 1, 0.052, 0.085],      // frontal bossing
      [1, 0.42, 0.05, 0.050, 0.080],   // right parietal eminence
      [-1, 0.42, 0.05, 0.050, 0.080],
      [0, 0.22, -1, 0.050, 0.085],     // occipital protuberance
      [1, -0.12, 0.18, -0.030, 0.095], // temporal flattening
      [-1, -0.12, 0.18, -0.030, 0.095],
      [0, 1, 0, 0.016, 0.10]           // vertex
    ];
    BUMPS.forEach(function (b) {
      var L = Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]);
      b[0] /= L; b[1] /= L; b[2] /= L;
    });
    function bumpAt(x, y, z) {
      var s = 0;
      for (var k = 0; k < BUMPS.length; k++) {
        var b = BUMPS[k];
        var d = 1 - (x * b[0] + y * b[1] + z * b[2]);
        s += b[3] * Math.exp(-(d * d) / (2 * b[4] * b[4]));
      }
      return s;
    }
    function vaultP(u, v) {
      var sx = Math.sin(v) * Math.cos(u), sy = Math.cos(v), sz = Math.sin(v) * Math.sin(u);
      var r = 1 + bumpAt(sx, sy, sz);
      return [VA * sx * r, VB * sy * r + VCY, VC * sz * r];
    }
    function inward(p, t) {
      var dx = p[0], dy = p[1] - VCY, dz = p[2];
      var L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      var f = (L - t) / L;
      return [dx * f, dy * f + VCY, dz * f];
    }
    function vCut(u) {
      var lo = 0.001, hi = Math.PI - 0.001, mid;
      for (var k = 0; k < 34; k++) {
        mid = (lo + hi) / 2;
        if (vaultP(u, mid)[1] > YCUT) lo = mid; else hi = mid;
      }
      return (lo + hi) / 2;
    }

    var NU = Q.vaultU, NV = Q.vaultV;

    (function buildVault() {
      var mb = new MB(), i, j;
      var aOut = mb.v.apply(mb, vaultP(0, 0));
      var aIn = mb.v.apply(mb, inward(vaultP(0, 0), VTH));
      var O = [], I = [];
      for (i = 0; i < NU; i++) {
        var u = i / NU * TAU, vc = vCut(u);
        O[i] = []; I[i] = [];
        for (j = 1; j <= NV; j++) {
          var po = vaultP(u, vc * (j / NV));
          O[i][j] = mb.v(po[0], po[1], po[2]);
          var pi = inward(po, VTH);
          I[i][j] = mb.v(pi[0], pi[1], pi[2]);
        }
      }
      for (i = 0; i < NU; i++) {
        var i2 = (i + 1) % NU;
        mb.tri(aOut, O[i2][1], O[i][1]);
        mb.tri(aIn, I[i][1], I[i2][1]);
        for (j = 1; j < NV; j++) {
          mb.quad(O[i][j], O[i][j + 1], O[i2][j + 1], O[i2][j]);
          mb.quad(I[i][j], I[i2][j], I[i2][j + 1], I[i][j + 1]);
        }
        /* cut rim: closes outer table onto inner table, shows the diploe gap */
        mb.quad(O[i][NV], O[i2][NV], I[i2][NV], I[i][NV]);
      }
      add(mb.outward().geo(), BONE, 0, 0, 0, { op: 1 }, P[1]);
    })();

    /* frontal crest + frontal sinus: the frontal bone's own geometry */
    (function buildFrontalDetail() {
      var crest = curveRings(
        [[0, 0.30, 1.24], [0, 0.62, 1.16], [0, 0.92, 0.94], [0, 1.16, 0.58], [0, 1.30, 0.16]],
        16, function (t) { return [0.055 * (1 - 0.55 * t), 0.022 * (1 - 0.4 * t)]; }
      );
      add(loft(crest, true, true).geo(), BONE2, 0, 0, 0, { op: 1 }, P[0]);
      [-1, 1].forEach(function (s) {
        var sinus = curveRings(
          [[s * 0.30, 0.16, 1.12], [s * 0.34, 0.30, 1.02], [s * 0.30, 0.40, 0.86]],
          8, function (t) { return [0.13 * Math.sin(Math.PI * (0.18 + 0.82 * t)), 0.10]; }
        );
        add(loft(sinus, true, true).geo(), DEEP, 0, 0, 0, { op: 1 }, P[0]);
      });
    })();

    /* ==================================================================== */
    /*  2. CRANIAL BASE - continuous height-field slab, three fossae         */
    /* ==================================================================== */
    var BRX = 1.20, BRZ = 1.42, BTH = 0.095;

    function baseTop(x, z) {
      var s1 = smooth(0.10, 0.58, z);
      var s2 = smooth(-0.34, 0.10, z);
      var y = -0.68 + 0.36 * s2 + 0.24 * s1;
      y -= 0.10 * Math.exp(-(x * x) / 0.017 - ((z - 0.06) * (z - 0.06)) / 0.022);   // sella
      y -= 0.07 * smooth(0.02, -0.58, z) * Math.exp(-(x * x) / 0.09);               // clivus
      y += 0.055 * Math.exp(-Math.pow(Math.abs(x) - 0.72, 2) / 0.05) * smooth(0.55, -0.15, z); // petrous ridge
      y -= 0.03 * Math.exp(-(x * x) / 0.22) * smooth(0.62, 0.95, z);                // orbital plate
      return y;
    }

    var HOLES = [
      { x: 0, z: -0.94, r: 0.33, s: 26 },       // foramen magnum
      { x: 0.60, z: -0.60, r: 0.085 }, { x: -0.60, z: -0.60, r: 0.085 },   // jugular
      { x: 0.30, z: -0.76, r: 0.052 }, { x: -0.30, z: -0.76, r: 0.052 },   // hypoglossal
      { x: 0.46, z: -0.36, r: 0.075 }, { x: -0.46, z: -0.36, r: 0.075 },   // carotid
      { x: 0.40, z: 0.06, r: 0.062 }, { x: -0.40, z: 0.06, r: 0.062 },     // ovale
      { x: 0.53, z: 0.02, r: 0.040 }, { x: -0.53, z: 0.02, r: 0.040 },     // spinosum
      { x: 0.24, z: 0.30, r: 0.050 }, { x: -0.24, z: 0.30, r: 0.050 },     // rotundum
      { x: 0.19, z: 0.58, r: 0.055 }, { x: -0.19, z: 0.58, r: 0.055 },     // optic canal
      /* superior orbital fissure: elongated slot, approximated by a tight ellipse */
      { x: 0.35, z: 0.46, r: 0.070, sx: 0.50, sz: 1.35, s: 20 },
      { x: -0.35, z: 0.46, r: 0.070, sx: 0.50, sz: 1.35, s: 20 }
    ];

    (function buildBase() {
      var outline = [], i;
      for (i = 0; i < 108; i++) {
        var a = i / 108 * TAU;
        outline.push([BRX * Math.cos(a), BRZ * Math.sin(a)]);
      }
      /* anisotropic holes: bake the ellipse into the contour, then pass r=1 */
      var geo = slabWithHoles(outline, HOLES.map(function (h) {
        return h.sx ? { x: h.x, z: h.z, r: h.r, sx: h.sx, sz: h.sz, s: h.s }
          : { x: h.x, z: h.z, r: h.r, s: h.s };
      }), baseTop, BTH);
      add(geo, BONE2, 0, 0, 0, { op: 1 }, P[6]);
    })();

    /* condyles + basilar part = occipital bone proper */
    (function buildOccipitalDetail() {
      [-1, 1].forEach(function (s) {
        var c = curveRings(
          [[s * 0.16, -0.86, -0.62], [s * 0.24, -0.90, -0.78], [s * 0.30, -0.92, -0.94], [s * 0.30, -0.90, -1.08]],
          10, function (t) { return [0.075 * Math.sin(Math.PI * (0.25 + 0.75 * t)), 0.055]; }
        );
        add(loft(c, true, true).geo(), BONE3, 0, 0, 0, { op: 1 }, P[3]);
      });
      var bas = curveRings(
        [[0, -0.74, -0.78], [0, -0.62, -0.42], [0, -0.52, -0.06], [0, -0.46, 0.16]],
        12, function (t) { return [0.20 * (1 - 0.45 * t), 0.075]; }
      );
      add(loft(bas, true, true).geo(), BONE3, 0, 0, 0, { op: 1 }, P[3]);
    })();

    /* ==================================================================== */
    /*  3. PETROUS TEMPORAL - lofted wedge, apex to mastoid                  */
    /* ==================================================================== */
    (function buildPetrous() {
      [-1, 1].forEach(function (s) {
        var ridge = curveRings(
          [[s * 0.20, -0.30, 0.02], [s * 0.46, -0.40, -0.14], [s * 0.74, -0.48, -0.30], [s * 0.96, -0.54, -0.46]],
          16, function (t) { return [0.045 + 0.115 * smooth(0, 0.85, t), 0.10 + 0.10 * smooth(0.1, 1, t)]; }
        );
        add(loft(ridge, true, true).geo(), BONE3, 0, 0, 0, { op: 1 }, P[2]);

        var sq = curveRings(
          [[s * 0.30, 0.10, 0.52], [s * 0.72, 0.02, 0.34], [s * 1.02, -0.06, 0.06], [s * 1.12, -0.14, -0.28]],
          14, function (t) { return [0.03, 0.20 * Math.sin(Math.PI * (0.25 + 0.6 * t)) + 0.06]; }
        );
        add(loft(sq, true, true).geo(), BONE2, 0, 0, 0, { op: 1 }, P[2]);

        var mast = curveRings(
          [[s * 1.00, -0.34, -0.40], [s * 1.06, -0.50, -0.34], [s * 1.04, -0.66, -0.28], [s * 0.98, -0.78, -0.24]],
          12, function (t) { return [0.17 * (1 - 0.55 * t) + 0.03, 0.15 * (1 - 0.5 * t) + 0.03]; }
        );
        add(loft(mast, true, true).geo(), BONE3, 0, 0, 0, { op: 1 }, P[2]);
      });
    })();

    /* ==================================================================== */
    /*  4. SPHENOID - body, wings, sella, pterygoid plates                   */
    /* ==================================================================== */
    (function buildSphenoid() {
      var body = [], k, j;
      for (k = 0; k <= 9; k++) {
        var t = k / 9, ring = [];
        for (j = 0; j < Q.loftRing; j++) {
          var a = j / Q.loftRing * TAU;
          var rx = 0.30 * Math.sin(Math.PI * (0.10 + 0.80 * t));
          var rz = 0.34 * Math.sin(Math.PI * (0.10 + 0.80 * t));
          ring.push([rx * Math.cos(a), lerp(-0.40, -0.10, t), rz * Math.sin(a)]);
        }
        body.push(ring);
      }
      add(loft(body, true, true).geo(), BONE3, 0, 0, 0, { op: 1 }, P[4]);

      var sella = [];
      for (k = 0; k <= 7; k++) {
        var t2 = k / 7, ring2 = [], rr = 0.30 * Math.sin(Math.PI * (0.5 + 0.5 * t2));
        for (j = 0; j < Q.loftRing; j++) {
          var a2 = j / Q.loftRing * TAU;
          ring2.push([rr * Math.cos(a2), lerp(-0.10, -0.02, t2) - 0.10 * (1 - t2), rr * Math.sin(a2)]);
        }
        sella.push(ring2);
      }
      add(loft(sella, false, false).geo(), DEEP, 0, 0, 0, { op: 1 }, P[4]);

      [-1, 1].forEach(function (s) {
        var gw = curveRings(
          [[s * 0.24, -0.24, 0.16], [s * 0.52, -0.20, 0.06], [s * 0.76, -0.16, -0.12], [s * 0.88, -0.14, -0.34]],
          14, function (t) { return [0.030, 0.10 + 0.14 * Math.sin(Math.PI * (0.15 + 0.75 * t))]; }
        );
        add(loft(gw, true, true).geo(), BONE3, 0, 0, 0, { op: 1 }, P[4]);

        var lw = curveRings(
          [[s * 0.18, -0.02, 0.30], [s * 0.42, 0.02, 0.30], [s * 0.62, 0.04, 0.20]],
          8, function (t) { return [0.024, 0.055 * (1 - 0.3 * t)]; }
        );
        add(loft(lw, true, true).geo(), BONE3, 0, 0, 0, { op: 1 }, P[4]);

        var pt = curveRings(
          [[s * 0.26, -0.40, 0.14], [s * 0.30, -0.62, 0.18], [s * 0.32, -0.82, 0.20], [s * 0.30, -0.96, 0.18]],
          14, function (t) { return [0.055 * (1 - 0.25 * t), 0.075 * (1 - 0.35 * t)]; }
        );
        add(loft(pt, true, true).geo(), BONE3, 0, 0, 0, { op: 1 }, P[4]);
      });
    })();

    /* ==================================================================== */
    /*  5. ETHMOID - cribriform plate with real perforations                 */
    /* ==================================================================== */
    (function buildEthmoid() {
      var cy = -0.06, cz = 0.62, hw = 0.17, hd = 0.15;
      var outline = [[-hw, cz - hd], [hw, cz - hd], [hw, cz + hd], [-hw, cz + hd]];
      var holes = [];
      for (var ix = -2; ix <= 2; ix++) {
        for (var iz = -1; iz <= 1; iz++) {
          holes.push({ x: ix * 0.062, z: cz + iz * 0.085, r: 0.022, s: 7 });
        }
      }
      add(slabWithHoles(outline, holes, function () { return cy; }, 0.055, 7), BONE, 0, 0, 0, { op: 1 }, P[5]);

      var cg = curveRings(
        [[0, -0.02, 0.56], [0, 0.10, 0.60], [0, 0.22, 0.62], [0, 0.32, 0.60]],
        10, function (t) { return [0.022, 0.075 * Math.sin(Math.PI * (0.25 + 0.65 * t))]; }
      );
      add(loft(cg, true, true).geo(), BONE2, 0, 0, 0, { op: 1 }, P[5]);

      [-1, 1].forEach(function (s) {
        var lb = curveRings(
          [[s * 0.24, -0.10, 0.60], [s * 0.28, -0.02, 0.56], [s * 0.26, 0.08, 0.50]],
          8, function (t) { return [0.07, 0.08 * (1 - 0.2 * t)]; }
        );
        add(loft(lb, true, true).geo(), BONE2, 0, 0, 0, { op: 1 }, P[5]);
      });
    })();

    /* ==================================================================== */
    /*  6. ORBITS - lofted funnels converging on the apex                    */
    /* ==================================================================== */
    (function buildOrbits() {
      [-1, 1].forEach(function (s) {
        var rings = [];
        for (var k = 0; k <= 8; k++) {
          var t = k / 8, ring = [];
          var cx = s * (0.34 + 0.10 * t), cy2 = 0.10 - 0.16 * t, cz2 = 0.86 - 0.42 * t;
          var r = 0.30 * Math.pow(1 - t, 0.72) + 0.035;
          for (var j = 0; j < Q.loftRing; j++) {
            var a = j / Q.loftRing * TAU;
            ring.push([cx + r * Math.cos(a) * 0.95, cy2 + r * Math.sin(a) * 1.05, cz2 + r * Math.sin(a) * 0.20]);
          }
          rings.push(ring);
        }
        add(loft(rings, false, false).geo(), BONE2, 0, 0, 0, { op: 0.92 }, P[12]);
      });
    })();

    /* ==================================================================== */
    /*  7. SUTURES - 22-station noisy splines, slightly inset                */
    /* ==================================================================== */
    (function buildSutures() {
      function sutureCurve(uFrom, uTo, vFrom, vTo, inset, wobble, N) {
        var pts = [], n = N || 22;
        for (var i = 0; i < n; i++) {
          var t = i / (n - 1);
          var u = lerp(uFrom, uTo, t);
          var v = lerp(vFrom, vTo, t) + Math.sin(t * Math.PI * 5) * wobble;
          pts.push(inward(vaultP(u, v), -inset));
        }
        return pts;
      }
      tube(sutureCurve(-Math.PI * 0.62, -Math.PI * 0.38, 0.42, 0.42, 0.012, 0.035), 0.022, SUT, P[1], 1);

      var sag = [];
      for (var i = 0; i < 22; i++) {
        var t = i / 21;
        var u = (t < 0.5) ? Math.PI * 0.5 : -Math.PI * 0.5;
        sag.push(inward(vaultP(u, 0.10 + t * 1.55), -0.012));
      }
      tube(sag, 0.020, SUT, P[1], 1);

      [-1, 1].forEach(function (s) {
        tube(sutureCurve(s * Math.PI * 0.42, s * Math.PI * 0.86, 0.62, 1.12, 0.012, 0.03), 0.020, SUT, P[1], 1);
        tube(sutureCurve(s * Math.PI * 0.10, s * Math.PI * 0.62, 1.30, 1.16, 0.012, 0.025), 0.016, SUT, P[2], 1);
      });

      /* middle meningeal artery grooving the inner table */
      [-1, 1].forEach(function (s) {
        var pts = [], n = 14;
        for (var k = 0; k < n; k++) {
          var tt = k / (n - 1);
          pts.push(inward(vaultP(s * lerp(Math.PI * 0.42, Math.PI * 0.78, tt), lerp(1.02, 1.42, tt)), 0.018));
        }
        tube(pts, 0.014, ART, P[13], 0.95);
      });
    })();

    /* ==================================================================== */
    /*  8. DIPLOE CROSS-SECTION - curved slab, two tables + trabeculae       */
    /* ==================================================================== */
    (function buildDiploe() {
      var R = 2.05, span = 0.62, gap = 0.085;
      function arcPlate(offset, thick) {
        var rings = [], N = 16;
        for (var i = 0; i <= N; i++) {
          var t = i / N, a = lerp(-span, span, t);
          var cx = Math.sin(a) * R, cz = Math.cos(a) * R;
          var ring = [];
          for (var j = 0; j < 8; j++) {
            var b = j / 8 * TAU;
            ring.push([
              cx + Math.cos(a) * Math.cos(b) * thick + Math.sin(a) * offset,
              0.42 + Math.sin(b) * thick,
              cz - Math.sin(a) * Math.cos(b) * thick + Math.cos(a) * offset
            ]);
          }
          rings.push(ring);
        }
        add(loft(rings, true, true).geo(), BONE, 0, 0, 0, { op: 1 }, P[14]);
      }
      arcPlate(gap * 0.5, 0.030);
      arcPlate(-gap * 0.5, 0.024);
      for (var k = 0; k < 16; k++) {
        var a = lerp(-span * 0.9, span * 0.9, k / 15) + (k % 2 ? 0.014 : -0.014);
        var x = Math.sin(a) * R, z = Math.cos(a) * R;
        add(strut(
          [x + Math.sin(a) * gap * 0.5, 0.43, z + Math.cos(a) * gap * 0.5],
          [x - Math.sin(a) * gap * 0.5, 0.41, z - Math.cos(a) * gap * 0.5], 0.007
        ), DEEP, 0, 0, 0, { op: 1 }, P[14]);
      }
    })();

    /* ==================================================================== */
    /*  labels                                                              */
    /* ==================================================================== */
    lab([
      ['Frontal / anterior fossa', [-1.55, 1.10, 0.55]],
      ['Parietal vault', [1.30, 1.42, -0.20]],
      ['Petrous temporal', [-1.28, -0.46, -0.34]],
      ['Foramen magnum', [0.05, -1.32, -0.94]],
      ['Sphenoid + sella', [0.05, -0.06, 0.30]],
      ['Cribriform plate', [0.62, 0.06, 0.64]],
      ['Middle fossa', [1.12, -0.42, 0.06]],
      ['Posterior fossa', [-1.02, -0.78, -0.62]],
      ['Orbital apex', [0.86, -0.06, 0.62]],
      ['Diploe cross-section', [1.86, 0.62, 1.10]]
    ], '#e5d4a8');
  }

  window.SkullSection = buildSkullSection;
})();
