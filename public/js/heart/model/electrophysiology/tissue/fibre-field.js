/* Fibre architecture.

   Cardiac muscle is not isotropic. Fibres run roughly parallel to the wall
   surface and their angle rotates through the wall thickness -- about -60
   degrees at the epicardium to +60 at the endocardium, a total twist of some
   120 degrees. That helical arrangement is why the ventricle wrings rather
   than squeezes, and why conduction is markedly faster along the fibres than
   across them.

   Each cell gets a unit fibre direction. The solver turns that into a
   diffusion tensor; this module only supplies the geometry. */

/* Normalised depth through the wall: 0 at the outer surface, 1 at the cavity. */
export function wallDepth(x, y, z, axes, inner, outer) {
  const rx = x / axes.a, ry = y / axes.b, rz = z / axes.c;
  const r = Math.sqrt(rx * rx + ry * ry + rz * rz);
  const d = (outer - r) / Math.max(1e-9, outer - inner);
  return d < 0 ? 0 : (d > 1 ? 1 : d);
}

/* Fibre angle in degrees at a given normalised depth. */
export function fibreAngle(depth, epiAngle, endoAngle) {
  const a0 = epiAngle === undefined ? -60 : epiAngle;
  const a1 = endoAngle === undefined ? 60 : endoAngle;
  return a0 + (a1 - a0) * depth;
}

/* Build a unit fibre direction for every tissue cell.

   The reference tangent is the intersection of the local wall plane with the
   horizontal plane, so the fibre angle is measured in the wall itself rather
   than in the global frame. Cells outside the mask get a zero vector. */
export function buildFibreField(tissue, options) {
  const o = options || {};
  const epiAngle = o.epiAngle === undefined ? -60 : o.epiAngle;
  const endoAngle = o.endoAngle === undefined ? 60 : o.endoAngle;
  const axes = o.axes || { a: 1, b: 1, c: 1 };
  const inner = o.inner === undefined ? 0.46 : o.inner;
  const outer = o.outer === undefined ? 0.78 : o.outer;

  const nx = tissue.nx, ny = tissue.ny, nz = tissue.nz;
  const nxy = nx * ny;
  const mask = tissue.mask;
  const cx = (nx - 1) / 2, cy = (ny - 1) / 2, cz = (nz - 1) / 2;

  const fibres = new Float32Array(nx * ny * nz * 3);

  for (let z = 0; z < nz; z++) {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = z * nxy + y * nx + x;
        if (!mask[i]) continue;

        const px = (x - cx), py = (y - cy), pz = (z - cz);

        /* outward normal of the ellipsoid through this point */
        let rx = px / (axes.a * axes.a), ry = py / (axes.b * axes.b), rz = pz / (axes.c * axes.c);
        const rl = Math.hypot(rx, ry, rz) || 1;
        rx /= rl; ry /= rl; rz /= rl;

        /* reference tangent: wall plane crossed with the vertical */
        let tx = ry * 1 - rz * 0, ty = rz * 0 - rx * 1, tz = rx * 0 - ry * 0;
        let tl = Math.hypot(tx, ty, tz);
        if (tl < 1e-9) { tx = 1; ty = 0; tz = 0; tl = 1; }
        tx /= tl; ty /= tl; tz /= tl;

        /* second tangent, completing the wall frame */
        const bx = ry * tz - rz * ty;
        const by = rz * tx - rx * tz;
        const bz = rx * ty - ry * tx;

        const depth = wallDepth(px, py, pz, axes, inner, outer);
        const ang = fibreAngle(depth, epiAngle, endoAngle) * Math.PI / 180;
        const ca = Math.cos(ang), sa = Math.sin(ang);

        const fx = ca * tx + sa * bx;
        const fy = ca * ty + sa * by;
        const fz = ca * tz + sa * bz;

        fibres[i * 3] = fx;
        fibres[i * 3 + 1] = fy;
        fibres[i * 3 + 2] = fz;
      }
    }
  }

  return fibres;
}

/* Conductance along a unit face normal, from the fibre direction and the two
   conductivities:  g = Dl (f.n)^2 + Dt (1 - (f.n)^2). */
export function faceConductance(fx, fy, fz, nx, ny, nz, dl, dt) {
  const proj = fx * nx + fy * ny + fz * nz;
  const along = proj * proj;
  return dl * along + dt * (1 - along);
}
