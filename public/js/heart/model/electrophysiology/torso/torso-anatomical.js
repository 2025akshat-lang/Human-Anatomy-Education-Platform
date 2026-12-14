/* An anatomically proportioned torso surface.

   HONEST SCOPE. This is not a patient-specific mesh from imaging. It is a
   procedural surface built from adult anthropometric proportions: shoulders
   wide, chest broad and flattened front to back, waist narrower, hips widening
   again. That is enough for the boundary element method, which needs a closed
   surface of roughly the right shape, and it is a real improvement on a plain
   ellipsoid -- an ellipsoid has the same cross-section at the shoulders as at
   the waist, which no torso does.

   What it does NOT give: absolute potentials calibrated to a real subject.
   Those need a segmented CT or MRI surface, and no amount of procedural
   shaping substitutes for it.

   Cross-sections are superellipses rather than ellipses, because a chest is
   flatter front-to-back than an ellipse of the same width. */

/* Half-width (x), half-depth (y) and superellipse exponent at control heights.
   Heights run from the hips at 0 to the neck at 1. */
export const TORSO_PROFILE = [
  { h: 0.00, halfWidth: 17.0, halfDepth: 11.0, power: 2.2 },  // hips
  { h: 0.18, halfWidth: 15.5, halfDepth: 10.0, power: 2.2 },  // lower abdomen
  { h: 0.36, halfWidth: 15.0, halfDepth: 10.0, power: 2.4 },  // waist
  { h: 0.56, halfWidth: 17.5, halfDepth: 11.5, power: 2.6 },  // lower chest
  { h: 0.74, halfWidth: 20.0, halfDepth: 12.0, power: 2.6 },  // upper chest
  { h: 0.86, halfWidth: 21.5, halfDepth: 11.5, power: 2.4 },  // shoulders
  { h: 1.00, halfWidth: 8.0, halfDepth: 7.0, power: 2.0 }     // neck
];

/* Interpolate the profile at a normalised height. */
export function profileAt(h) {
  const p = TORSO_PROFILE;
  if (h <= p[0].h) return Object.assign({}, p[0], { h });
  if (h >= p[p.length - 1].h) return Object.assign({}, p[p.length - 1], { h });

  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i], b = p[i + 1];
    if (h >= a.h && h <= b.h) {
      const t = (h - a.h) / (b.h - a.h);
      return {
        h,
        halfWidth: a.halfWidth + (b.halfWidth - a.halfWidth) * t,
        halfDepth: a.halfDepth + (b.halfDepth - a.halfDepth) * t,
        power: a.power + (b.power - a.power) * t
      };
    }
  }
  return Object.assign({}, p[p.length - 1], { h });
}

/* A point on the superellipse cross-section at angle theta.

   The superellipse |x/a|^n + |y/b|^n = 1 is used in its parametric form, so a
   larger power flattens the sides and squarer shoulders come out for free. */
export function sectionPoint(theta, halfWidth, halfDepth, power) {
  const c = Math.cos(theta), s = Math.sin(theta);
  const e = 2 / power;
  return [
    halfWidth * Math.sign(c) * Math.pow(Math.abs(c), e),
    halfDepth * Math.sign(s) * Math.pow(Math.abs(s), e)
  ];
}

/* Build the closed surface.

   Same output shape as buildTorsoMesh, so it drops straight into the boundary
   element solver: vertices, triangles, outward normals, areas. */
export function buildAnatomicalTorso(options) {
  const o = options || {};
  const rings = o.rings || 24;
  const segments = o.segments || 32;
  const height = o.height === undefined ? 60 : o.height;
  const scale = o.scale === undefined ? 1 : o.scale;
  const profile = o.profile || TORSO_PROFILE;

  const vertices = [];
  const triangles = [];

  const bottomZ = -height / 2;
  const topZ = height / 2;

  /* ring vertices, bottom to top */
  const ringStart = [];
  for (let r = 0; r < rings; r++) {
    const h = rings === 1 ? 0 : r / (rings - 1);
    const p = profileAt(h);
    const z = bottomZ + h * height;
    ringStart.push(vertices.length);
    for (let s = 0; s < segments; s++) {
      const theta = 2 * Math.PI * s / segments;
      const xy = sectionPoint(theta, p.halfWidth * scale, p.halfDepth * scale, p.power);
      vertices.push([xy[0], xy[1], z]);
    }
  }

  const bottomCentre = vertices.length;
  vertices.push([0, 0, bottomZ]);
  const topCentre = vertices.length;
  vertices.push([0, 0, topZ]);

  /* side quads */
  for (let r = 0; r < rings - 1; r++) {
    for (let s = 0; s < segments; s++) {
      const s1 = (s + 1) % segments;
      const v00 = ringStart[r] + s;
      const v01 = ringStart[r] + s1;
      const v10 = ringStart[r + 1] + s;
      const v11 = ringStart[r + 1] + s1;
      triangles.push([v00, v10, v11]);
      triangles.push([v00, v11, v01]);
    }
  }

  /* caps: fans around a centre vertex, wound so the normals point out */
  for (let s = 0; s < segments; s++) {
    const s1 = (s + 1) % segments;
    triangles.push([bottomCentre, ringStart[0] + s, ringStart[0] + s1]);
    triangles.push([topCentre, ringStart[rings - 1] + s1, ringStart[rings - 1] + s]);
  }

  /* Orientation check.

     The caps and the side bands can be wound consistently with each other and
     still come out globally inside-out -- which is exactly what happened here:
     the closed surface subtended -4 pi instead of +4 pi. The magnitude is the
     proof that it is closed; the sign says the normals point inward.

     The boundary element solver is written for outward normals, and the
     ellipsoid mesh it was validated against has them, so the whole surface is
     flipped when the sign is wrong. Doing this from a measurement rather than
     from a hand-derived winding rule means it cannot drift out of step with
     the triangle generation. */
  let signedVolume = 0;
  for (let t = 0; t < triangles.length; t++) {
    const [i0, i1, i2] = triangles[t];
    const p0 = vertices[i0], p1 = vertices[i1], p2 = vertices[i2];
    signedVolume +=
      p0[0] * (p1[1] * p2[2] - p1[2] * p2[1]) -
      p0[1] * (p1[0] * p2[2] - p1[2] * p2[0]) +
      p0[2] * (p1[0] * p2[1] - p1[1] * p2[0]);
  }
  if (signedVolume < 0) {
    for (let t = 0; t < triangles.length; t++) {
      const tri = triangles[t];
      const tmp = tri[1]; tri[1] = tri[2]; tri[2] = tmp;
    }
  }

  /* normals and areas */
  const normals = [];
  const areas = [];
  for (let t = 0; t < triangles.length; t++) {
    const [i0, i1, i2] = triangles[t];
    const p0 = vertices[i0], p1 = vertices[i1], p2 = vertices[i2];
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (len < 1e-12) {
      throw new Error('torso-anatomical: degenerate triangle ' + t);
    }
    areas.push(len / 2);
    normals.push([nx / len, ny / len, nz / len]);
  }

  return {
    vertices, triangles, normals, areas,
    nodeCount: vertices.length,
    triangleCount: triangles.length,
    height,
    rings,
    segments,
    /* kept so callers that expect the ellipsoid's fields do not break */
    axes: {
      a: profileAt(0.86).halfWidth * scale,
      b: profileAt(0.86).halfDepth * scale,
      c: height / 2
    }
  };
}

/* A quick width profile, for checking that the shape really does narrow at the
   waist. Returns half-width at each control height. */
export function widthProfile(steps) {
  const n = steps || 7;
  const out = [];
  for (let i = 0; i < n; i++) {
    const h = n === 1 ? 0 : i / (n - 1);
    const p = profileAt(h);
    out.push({ h, halfWidth: p.halfWidth, halfDepth: p.halfDepth });
  }
  return out;
}
