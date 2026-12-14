import { reactionU, reactionV, ALIEV_PANFILOV } from './ionic-model.js';
import { ventricleMask } from './ventricle-geometry.js';
import { buildFibreField, faceConductance } from './fibre-field.js';

/* Anisotropic monodomain reaction-diffusion.

       dU/dt = div(D grad U) + reaction(U, V)

   with D a tensor built from the local fibre direction rather than a scalar.
   Conductivity is Dl along the fibre and Dt across it, so the wavefront is an
   ellipse, not a circle, and the conduction velocity ratio is sqrt(Dl/Dt).

   Discretisation uses face conductances: for the face between two cells with
   unit normal n, the conductance is n.D.n, which for this tensor reduces to

       g = Dl (f.n)^2 + Dt (1 - (f.n)^2)

   That is exact for the tensor, and it keeps the stencil to six neighbours --
   anisotropy costs arithmetic, not bandwidth. */
export function createAnisotropicTissue(options) {
  const o = options || {};
  const nx = o.nx || 32;
  const ny = o.ny || 32;
  const nz = o.nz || 32;
  const dx = o.dx === undefined ? 0.025 : o.dx;
  const Dl = o.Dl === undefined ? 0.0024 : o.Dl;
  const Dt = o.Dt === undefined ? 0.0006 : o.Dt;
  const params = o.params || ALIEV_PANFILOV;
  const dt = o.dt === undefined ? 0.03 : o.dt;

  /* the stability limit follows the fastest direction */
  const cfl = (dx * dx) / (6 * Dl);
  if (dt > cfl) {
    throw new Error(
      'createAnisotropicTissue: dt ' + dt + ' ms exceeds the CFL limit ' +
      cfl.toFixed(4) + ' ms for dx=' + dx + ' cm, Dl=' + Dl + ' cm^2/ms.'
    );
  }

  /* A box of tissue is useful for measurement: a shell has no cavity-free
     path, so a velocity probe placed at the geometric centre sits in empty
     space and never activates. The ventricle shell is the default because it
     is the physiological case; the box exists so anisotropy can be measured
     without geometry confounding it. */
  let mask, tissueCells;
  if (o.geometry === 'box') {
    mask = new Uint8Array(nx * ny * nz).fill(1);
    tissueCells = mask.length;
  } else {
    const geo = ventricleMask({ nx, ny, nz, outer: o.outer, inner: o.inner });
    mask = geo.mask;
    tissueCells = geo.tissueCells;
  }
  const n = nx * ny * nz;
  const nxy = nx * ny;

  const u = new Float32Array(n);
  const v = new Float32Array(n);
  const du = new Float32Array(n);
  const dv = new Float32Array(n);

  const axes = { a: 1, b: 1, c: 1 };
  const uniform = o.uniformFibre;
  const fibres = uniform ? (() => {
    const f = new Float32Array(nx * ny * nz * 3);
    const len = Math.hypot(uniform[0], uniform[1], uniform[2]) || 1;
    for (let i = 0; i < nx * ny * nz; i++) {
      f[i * 3] = uniform[0] / len;
      f[i * 3 + 1] = uniform[1] / len;
      f[i * 3 + 2] = uniform[2] / len;
    }
    return f;
  })() : buildFibreField(
    { nx, ny, nz, mask },
    {
      axes,
      inner: o.inner === undefined ? 0.46 : o.inner,
      outer: o.outer === undefined ? 0.78 : o.outer,
      epiAngle: o.epiAngle,
      endoAngle: o.endoAngle
    }
  );

  let time = 0;
  let steps = 0;

  const idx = (x, y, z) => z * nxy + y * nx + x;
  const invDx2 = 1 / (dx * dx);

  function step() {
    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const i = z * nxy + y * nx + x;
          if (!mask[i]) { du[i] = 0; dv[i] = 0; continue; }

          const f3 = i * 3;
          const fx = fibres[f3], fy = fibres[f3 + 1], fz = fibres[f3 + 2];
          const c = u[i];
          let flux = 0;

          if (x > 0 && mask[i - 1]) {
            const g = faceConductance(fx, fy, fz, 1, 0, 0, Dl, Dt);
            flux += g * (u[i - 1] - c);
          }
          if (x < nx - 1 && mask[i + 1]) {
            const g = faceConductance(fx, fy, fz, 1, 0, 0, Dl, Dt);
            flux += g * (u[i + 1] - c);
          }
          if (y > 0 && mask[i - nx]) {
            const g = faceConductance(fx, fy, fz, 0, 1, 0, Dl, Dt);
            flux += g * (u[i - nx] - c);
          }
          if (y < ny - 1 && mask[i + nx]) {
            const g = faceConductance(fx, fy, fz, 0, 1, 0, Dl, Dt);
            flux += g * (u[i + nx] - c);
          }
          if (z > 0 && mask[i - nxy]) {
            const g = faceConductance(fx, fy, fz, 0, 0, 1, Dl, Dt);
            flux += g * (u[i - nxy] - c);
          }
          if (z < nz - 1 && mask[i + nxy]) {
            const g = faceConductance(fx, fy, fz, 0, 0, 1, Dl, Dt);
            flux += g * (u[i + nxy] - c);
          }

          du[i] = flux * invDx2 + reactionU(c, v[i], params);
          dv[i] = reactionV(c, v[i], params);
        }
      }
    }

    for (let i = 0; i < n; i++) {
      if (!mask[i]) continue;
      u[i] += dt * du[i];
      v[i] += dt * dv[i];
      if (u[i] < 0) u[i] = 0;
      else if (u[i] > 1) u[i] = 1;
    }
    time += dt;
    steps++;
  }

  function run(milliseconds) {
    const target = Math.round(milliseconds / dt);
    for (let s = 0; s < target; s++) step();
    return time;
  }

  function reset() { u.fill(0); v.fill(0); time = 0; steps = 0; }

  function stimulusSlab(zFrom, zTo, amplitude) {
    const amp = amplitude === undefined ? 1 : amplitude;
    for (let z = zFrom; z <= zTo; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const i = idx(x, y, z);
          if (mask[i]) u[i] = amp;
        }
      }
    }
  }

  /* Point stimulus. A slab is only useful when the wave is meant to be planar
     in one direction; to compare propagation along two axes from the same
     origin you need a point, otherwise the start point is already excited when
     the slab covers it and the timing degenerates. */
  function stimulusPoint(cx, cy, cz, radius, amplitude) {
    const r = radius === undefined ? 1 : radius;
    const amp = amplitude === undefined ? 1 : amplitude;
    const r2 = r * r;
    for (let z = Math.max(0, cz - r); z <= Math.min(nz - 1, cz + r); z++) {
      for (let y = Math.max(0, cy - r); y <= Math.min(ny - 1, cy + r); y++) {
        for (let x = Math.max(0, cx - r); x <= Math.min(nx - 1, cx + r); x++) {
          const ddx = x - cx, ddy = y - cy, ddz = z - cz;
          if (ddx * ddx + ddy * ddy + ddz * ddz > r2) continue;
          const i = idx(x, y, z);
          if (mask[i]) u[i] = amp;
        }
      }
    }
  }

  function activity() {
    let sum = 0, count = 0;
    for (let i = 0; i < n; i++) { if (!mask[i]) continue; sum += u[i]; count++; }
    return count ? sum / count : 0;
  }

  function excitedCount(threshold) {
    const th = threshold === undefined ? 0.5 : threshold;
    let c = 0;
    for (let i = 0; i < n; i++) if (mask[i] && u[i] > th) c++;
    return c;
  }

  return {
    nx, ny, nz, dx, dt, Dl, Dt, params,
    mask, u, v, fibres, tissueCells,
    idx, step, run, reset, stimulusSlab, stimulusPoint, activity, excitedCount,
    time: () => time,
    steps: () => steps,
    cflLimit: cfl,
    anisotropyRatio: Dl / Dt
  };
}

/* Measure conduction velocity along an arbitrary direction, by timing the
   threshold crossing at two points. */
export function velocityAlong(tissue, from, to, threshold) {
  const th = threshold === undefined ? 0.5 : threshold;
  const i1 = tissue.idx(from[0], from[1], from[2]);
  const i2 = tissue.idx(to[0], to[1], to[2]);
  let t1 = null, t2 = null;

  for (let s = 0; s < 8000; s++) {
    if (t1 === null && tissue.u[i1] > th) t1 = tissue.time();
    if (t2 === null && tissue.u[i2] > th) t2 = tissue.time();
    if (t1 !== null && t2 !== null) break;
    tissue.step();
  }
  if (t1 === null || t2 === null) return null;

  const dx = (to[0] - from[0]) * tissue.dx;
  const dy = (to[1] - from[1]) * tissue.dx;
  const dz = (to[2] - from[2]) * tissue.dx;
  const dist = Math.hypot(dx, dy, dz);
  const dtms = t2 - t1;
  if (dtms <= 0) return null;
  return (dist / dtms) * 1000;
}
