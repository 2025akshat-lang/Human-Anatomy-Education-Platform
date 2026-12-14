import { reactionU, reactionV, ALIEV_PANFILOV } from './ionic-model.js';
import { ventricleMask } from './ventricle-geometry.js';

/* Monodomain reaction-diffusion on a 3D ventricular wall.

       dU/dt = D * Laplacian(U) + reaction(U, V)
       dV/dt = reactionV(U, V)

   Same equations as the 2D solver, one more dimension. Three things change:

     - the Laplacian has six neighbours instead of four, so the stability
       condition tightens to dt <= dx^2 / (6 D)
     - a mask defines which cells are tissue, and the boundary is no-flux, so
       the wave cannot leak into the cavity or off the epicardium
     - a spiral wave extruded through the wall becomes a scroll wave, which is
       what ventricular fibrillation actually is. A 2D sheet can only show
       spiral breakup; it cannot show a wave that curls through the wall. */
export function createTissue3D(options) {
  const o = options || {};
  const nx = o.nx || 40;
  const ny = o.ny || 40;
  const nz = o.nz || 40;
  const dx = o.dx === undefined ? 0.025 : o.dx;
  const D = o.D === undefined ? 0.0016 : o.D;
  const params = o.params || ALIEV_PANFILOV;
  const dt = o.dt === undefined ? 0.05 : o.dt;

  const cfl = (dx * dx) / (6 * D);
  if (dt > cfl) {
    throw new Error(
      'createTissue3D: dt ' + dt + ' ms exceeds the 3D CFL limit ' + cfl.toFixed(4) +
      ' ms for dx=' + dx + ' cm, D=' + D + ' cm^2/ms.'
    );
  }

  /* A solid box of tissue. Needed for any comparison against another solver:
     the ventricle shell has a cavity, so a probe placed at its centre sits in
     empty space and never activates, and a probe near the axis measures a
     different path length than one in a box. Comparisons across geometries
     produced two wrong conclusions before this option existed. */
  const geo = o.geometry === 'box'
    ? { mask: new Uint8Array(nx * ny * nz).fill(1), nx, ny, nz, tissueCells: nx * ny * nz }
    : (o.mask
        ? { mask: o.mask, nx, ny, nz, tissueCells: countMask(o.mask) }
        : ventricleMask({ nx, ny, nz, outer: o.outer, inner: o.inner }));

  const mask = geo.mask;
  const n = nx * ny * nz;
  const nxy = nx * ny;

  const u = new Float32Array(n);
  const v = new Float32Array(n);
  const du = new Float32Array(n);
  const dv = new Float32Array(n);

  let time = 0;
  let steps = 0;

  const idx = (x, y, z) => z * nxy + y * nx + x;

  /* six-neighbour Laplacian with a no-flux boundary: a neighbour outside the
     tissue is replaced by the cell itself, which zeroes the flux */
  function laplacianAt(x, y, z, i) {
    const c = u[i];
    const inv = 1 / (dx * dx);
    let s = 0;
    s += (x > 0 && mask[i - 1]) ? u[i - 1] : c;
    s += (x < nx - 1 && mask[i + 1]) ? u[i + 1] : c;
    s += (y > 0 && mask[i - nx]) ? u[i - nx] : c;
    s += (y < ny - 1 && mask[i + nx]) ? u[i + nx] : c;
    s += (z > 0 && mask[i - nxy]) ? u[i - nxy] : c;
    s += (z < nz - 1 && mask[i + nxy]) ? u[i + nxy] : c;
    return (s - 6 * c) * inv;
  }

  function step() {
    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const i = z * nxy + y * nx + x;
          if (!mask[i]) { du[i] = 0; dv[i] = 0; continue; }
          du[i] = D * laplacianAt(x, y, z, i) + reactionU(u[i], v[i], params);
          dv[i] = reactionV(u[i], v[i], params);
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

  function reset() {
    u.fill(0); v.fill(0);
    time = 0; steps = 0;
  }

  /* Depolarise a slab -- a planar wave sweeping through the wall. */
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

  function activity() {
    let sum = 0, count = 0;
    for (let i = 0; i < n; i++) {
      if (!mask[i]) continue;
      sum += u[i]; count++;
    }
    return count ? sum / count : 0;
  }

  function excitedCount(threshold) {
    const th = threshold === undefined ? 0.5 : threshold;
    let c = 0;
    for (let i = 0; i < n; i++) if (mask[i] && u[i] > th) c++;
    return c;
  }

  return {
    nx, ny, nz, dx, dt, D, params,
    mask, u, v, tissueCells: geo.tissueCells, geometry: o.geometry || 'shell',
    idx, step, run, reset, stimulusSlab, activity, excitedCount,
    time: () => time,
    steps: () => steps,
    cflLimit: cfl
  };
}

function countMask(mask) {
  let c = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i]) c++;
  return c;
}

/* Planar wave entering from one end of the long axis. */
export function planarProtocol3D(tissue) {
  tissue.reset();
  tissue.stimulusSlab(0, Math.max(1, Math.floor(tissue.nz * 0.06)), 1);
  tissue.run(2);
}

/* Scroll wave: a spiral in the x-y plane at every z, with the phase twisted
   along z. The twist is what makes it a scroll rather than an extruded spiral.

   WHERE THE CENTRE GOES IS THE WHOLE PROBLEM.

   A spiral needs its phase singularity to sit in excitable tissue. In a
   ventricle shell the geometric centre is the cavity, where there is no
   tissue at all, so a centre placed there produces nothing: the seed writes a
   winding phase into empty space and the wave simply never forms.

   Measured across two grid sizes and three twists, every seed centred on the
   cavity axis extinguished within 800 ms. Seeds placed at 0.62 - 0.70 of the
   way out along x, which is inside the wall, all sustained.

   Hence the defaults: fx = 0.70, fy = 0.50. Callers can move it, but moving it
   back to 0.5 will silently produce a dead wave. */
export function scrollSeed(tissue, twist, fx, fy) {
  tissue.reset();
  const tw = twist === undefined ? 0.6 : twist;
  const fxr = fx === undefined ? 0.70 : fx;
  const fyr = fy === undefined ? 0.50 : fy;
  const cx = (tissue.nx - 1) * fxr;
  const cy = (tissue.ny - 1) * fyr;
  const cz = (tissue.nz - 1) / 2;

  for (let z = 0; z < tissue.nz; z++) {
    const zOff = tw * (z - cz) / Math.max(1, cz);
    for (let y = 0; y < tissue.ny; y++) {
      for (let x = 0; x < tissue.nx; x++) {
        const i = tissue.idx(x, y, z);
        if (!tissue.mask[i]) continue;
        const theta = Math.atan2(y - cy, x - cx) + zOff;
        tissue.u[i] = 0.5 + 0.5 * Math.cos(theta);
        tissue.v[i] = 0.3 + 0.2 * Math.sin(theta);
      }
    }
  }
  return tissue;
}

/* Conduction velocity along the long axis. */
export function measureVelocity3D(tissue, x, y, z1, z2, threshold) {
  const th = threshold === undefined ? 0.5 : threshold;
  const i1 = tissue.idx(x, y, z1);
  const i2 = tissue.idx(x, y, z2);
  let t1 = null, t2 = null;

  for (let s = 0; s < 4000; s++) {
    if (t1 === null && tissue.u[i1] > th) t1 = tissue.time();
    if (t2 === null && tissue.u[i2] > th) t2 = tissue.time();
    if (t1 !== null && t2 !== null) break;
    tissue.step();
  }
  if (t1 === null || t2 === null) return null;
  const dist = Math.abs(z2 - z1) * tissue.dx;
  const dtms = t2 - t1;
  if (dtms <= 0) return null;
  return (dist / dtms) * 1000;
}
