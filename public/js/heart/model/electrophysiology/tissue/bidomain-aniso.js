import { reactionU, reactionV, ALIEV_PANFILOV } from './ionic-model.js';
import { ventricleMask } from './ventricle-geometry.js';
import { buildFibreField, faceConductance } from './fibre-field.js';
import { makeOperator, solveCG } from './elliptic-solver.js';

/* Anisotropic bidomain.

   Both domains get their own fibre-reinforced conductivity tensor: Di with
   longitudinal and transverse components, and De with its own pair. The
   equations are unchanged from the isotropic bidomain --

       div( (Di + De) grad phi_e ) = - div( Di grad Vm )
       dVm/dt = div( Di grad (Vm + phi_e) ) - I_ion

   -- but the conductivities are now tensors, so the discretisation needs the
   face conductance rather than a scalar.

   WHY THIS MATTERS. When the two domains share the same anisotropy ratio, the
   system collapses exactly onto a monodomain with an effective conductivity
   Di*lambda/(1+lambda). Everything interesting about bidomain lives in the
   case where the ratios DIFFER: the intracellular and extracellular spaces
   then redistribute current differently along and across the fibres, and
   conduction stops being a simple rescaling of the monodomain. That unequal
   case is what this module exists to make possible. */

function axisIndices(axis) {
  if (axis === 'x') return { along: 0, u: 1, v: 2 };
  if (axis === 'z') return { along: 2, u: 0, v: 1 };
  return { along: 1, u: 0, v: 2 };
}

export function createAnisotropicBidomain(options) {
  const o = options || {};
  const nx = o.nx || 16;
  const ny = o.ny || 16;
  const nz = o.nz || 16;
  const dx = o.dx === undefined ? 0.025 : o.dx;

  const DiL = o.DiL === undefined ? 0.0024 : o.DiL;
  const DiT = o.DiT === undefined ? 0.0006 : o.DiT;
  const DeL = o.DeL === undefined ? 0.0024 : o.DeL;
  const DeT = o.DeT === undefined ? 0.0006 : o.DeT;

  const params = o.params || ALIEV_PANFILOV;
  const dt = o.dt === undefined ? 0.02 : o.dt;
  const iterations = o.iterations === undefined ? 40 : o.iterations;
  /* 'jacobi' is the fixed-sweep relaxation; 'cg' solves the elliptic equation
     exactly each step. Same convention as the isotropic bidomain. */
  const solver = o.solver === undefined ? 'jacobi' : o.solver;
  const cgTolerance = o.cgTolerance === undefined ? 1e-8 : o.cgTolerance;
  const cgMaxIterations = o.cgMaxIterations === undefined ? 400 : o.cgMaxIterations;

  const n = nx * ny * nz;
  const nxy = nx * ny;

  let mask, tissueCells;
  if (o.geometry === 'box') {
    mask = new Uint8Array(n).fill(1);
    tissueCells = n;
  } else {
    const geo = ventricleMask({ nx, ny, nz, outer: o.outer, inner: o.inner });
    mask = geo.mask;
    tissueCells = geo.tissueCells;
  }

  const fibres = o.uniformFibre
    ? (() => {
        const f = new Float32Array(n * 3);
        const len = Math.hypot(o.uniformFibre[0], o.uniformFibre[1], o.uniformFibre[2]) || 1;
        for (let i = 0; i < n; i++) {
          f[i * 3] = o.uniformFibre[0] / len;
          f[i * 3 + 1] = o.uniformFibre[1] / len;
          f[i * 3 + 2] = o.uniformFibre[2] / len;
        }
        return f;
      })()
    : buildFibreField(
        { nx, ny, nz, mask },
        {
          axes: { a: 1, b: 1, c: 1 },
          inner: o.inner === undefined ? 0.46 : o.inner,
          outer: o.outer === undefined ? 0.78 : o.outer,
          epiAngle: o.epiAngle,
          endoAngle: o.endoAngle
        }
      );

  const Vm = new Float32Array(n);
  const v = new Float32Array(n);
  const phiE = new Float32Array(n);
  const phiNext = new Float32Array(n);
  const dV = new Float32Array(n);
  const dv = new Float32Array(n);

  let time = 0;
  let steps = 0;

  const idx = (x, y, z) => z * nxy + y * nx + x;
  const invDx2 = 1 / (dx * dx);

  /* Six faces, each with its own conductance in each domain. The face
     conductance formula is the same one the anisotropic monodomain uses. */
  function faceData(i, x, y, z) {
    const f3 = i * 3;
    const fx = fibres[f3], fy = fibres[f3 + 1], fz = fibres[f3 + 2];

    const faces = [];
    const push = (j, n0, n1, n2) => {
      const gi = faceConductance(fx, fy, fz, n0, n1, n2, DiL, DiT);
      const ge = faceConductance(fx, fy, fz, n0, n1, n2, DeL, DeT);
      faces.push({ j, gi, g: gi + ge });
    };

    if (x > 0 && mask[i - 1]) push(i - 1, 1, 0, 0);
    if (x < nx - 1 && mask[i + 1]) push(i + 1, 1, 0, 0);
    if (y > 0 && mask[i - nx]) push(i - nx, 0, 1, 0);
    if (y < ny - 1 && mask[i + nx]) push(i + nx, 0, 1, 0);
    if (z > 0 && mask[i - nxy]) push(i - nxy, 0, 0, 1);
    if (z < nz - 1 && mask[i + nxy]) push(i + nxy, 0, 0, 1);

    return faces;
  }

  /* Jacobi relaxation for the elliptic equation, with tensor conductances.

       phi_i = ( sum G_f phi_j + sum Di_f (V_j - V_i) ) / sum G_f

     which is the anisotropic form of the scalar update. */
  function solvePhiE() {
    for (let it = 0; it < iterations; it++) {
      for (let z = 0; z < nz; z++) {
        for (let y = 0; y < ny; y++) {
          for (let x = 0; x < nx; x++) {
            const i = z * nxy + y * nx + x;
            if (!mask[i]) { phiNext[i] = 0; continue; }

            const faces = faceData(i, x, y, z);
            if (faces.length === 0) { phiNext[i] = 0; continue; }

            let num = 0, den = 0;
            for (let f = 0; f < faces.length; f++) {
              const fd = faces[f];
              num += fd.g * phiE[fd.j] + fd.gi * (Vm[fd.j] - Vm[i]);
              den += fd.g;
            }
            phiNext[i] = den > 0 ? num / den : 0;
          }
        }
      }
      phiE.set(phiNext);
    }
  }

  /* CG path. The operator carries the same tensor face conductances as the
     Jacobi update, and the right-hand side uses the same scaling -- no 1/dx^2
     anywhere on either side, because the discrete equation is written in terms
     of raw neighbour sums. Mixing the two scalings is what made an earlier
     version of the isotropic solver produce a field 1/dx^2 too large. */
  let cgOperator = null;
  let cgWork = null;
  let lastCg = null;

  function buildCgOperator() {
    return makeOperator(n, (i) => {
      if (!mask[i]) return [];
      const x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / nxy);
      const faces = faceData(i, x, y, z);
      return faces.map(f => ({ j: f.j, g: f.g }));
    });
  }

  function solvePhiEExact() {
    if (!cgOperator) { cgOperator = buildCgOperator(); cgWork = new Float64Array(n); }

    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const i = z * nxy + y * nx + x;
          if (!mask[i]) { cgWork[i] = 0; continue; }
          const faces = faceData(i, x, y, z);
          let sum = 0;
          for (let f = 0; f < faces.length; f++) {
            const fd = faces[f];
            sum += fd.gi * (Vm[fd.j] - Vm[i]);
          }
          cgWork[i] = -sum;
        }
      }
    }

    const result = solveCG(cgOperator, cgWork, phiE, {
      tolerance: cgTolerance,
      maxIterations: cgMaxIterations
    });
    lastCg = { iterations: result.iterations, residual: result.residual, converged: result.converged };
  }

  function step() {
    if (solver === 'cg') solvePhiEExact();
    else solvePhiE();

    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const i = z * nxy + y * nx + x;
          if (!mask[i]) { dV[i] = 0; dv[i] = 0; continue; }

          const faces = faceData(i, x, y, z);
          let flux = 0;
          for (let f = 0; f < faces.length; f++) {
            const fd = faces[f];
            flux += fd.gi * ((Vm[fd.j] - Vm[i]) + (phiE[fd.j] - phiE[i]));
          }

          dV[i] = flux * invDx2 + reactionU(Vm[i], v[i], params);
          dv[i] = reactionV(Vm[i], v[i], params);
        }
      }
    }

    for (let i = 0; i < n; i++) {
      if (!mask[i]) continue;
      Vm[i] += dt * dV[i];
      v[i] += dt * dv[i];
      if (Vm[i] < 0) Vm[i] = 0;
      else if (Vm[i] > 1) Vm[i] = 1;
    }

    time += dt;
    steps++;
  }

  function run(milliseconds) {
    const target = Math.round(milliseconds / dt);
    for (let s = 0; s < target; s++) step();
    return time;
  }

  function reset() { Vm.fill(0); v.fill(0); phiE.fill(0); time = 0; steps = 0; }

  function stimulusSlab(zFrom, zTo, amplitude) {
    const amp = amplitude === undefined ? 1 : amplitude;
    for (let z = zFrom; z <= zTo; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const i = idx(x, y, z);
          if (mask[i]) Vm[i] = amp;
        }
      }
    }
  }

  function stimulusPoint(cx, cy, cz, radius, amplitude) {
    const r = radius === undefined ? 2 : radius;
    const amp = amplitude === undefined ? 1 : amplitude;
    for (let z = Math.max(0, cz - r); z <= Math.min(nz - 1, cz + r); z++) {
      for (let y = Math.max(0, cy - r); y <= Math.min(ny - 1, cy + r); y++) {
        for (let x = Math.max(0, cx - r); x <= Math.min(nx - 1, cx + r); x++) {
          const ddx = x - cx, ddy = y - cy, ddz = z - cz;
          if (ddx * ddx + ddy * ddy + ddz * ddz > r * r) continue;
          const i = idx(x, y, z);
          if (mask[i]) Vm[i] = amp;
        }
      }
    }
  }

  function activity() {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += Vm[i];
    return sum / n;
  }

  function extracellularRange() {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) {
      if (phiE[i] < lo) lo = phiE[i];
      if (phiE[i] > hi) hi = phiE[i];
    }
    return { min: lo, max: hi, span: hi - lo };
  }

  const iRatio = DiL / DiT;
  const eRatio = DeL / DeT;
  const lambda = DeL / DiL;

  return {
    nx, ny, nz, dx, dt, params, iterations, solver,
    cgStats: () => lastCg,
    DiL, DiT, DeL, DeT,
    Vm, v, phiE, fibres,
    mask, tissueCells,
    idx, step, run, reset, stimulusSlab, stimulusPoint, activity,
    extracellularRange,
    intracellularRatio: iRatio,
    extracellularRatio: eRatio,
    lambda,
    /* true when the two domains share an anisotropy ratio -- the case that
       collapses onto a monodomain */
    equalAnisotropy: Math.abs(iRatio - eRatio) < 1e-9 * Math.max(1, iRatio),
    predictedVelocityRatio() { return Math.sqrt(lambda / (1 + lambda)); },
    time: () => time,
    steps: () => steps
  };
}

/* Conduction velocity along an axis, timed between two points. */
export function velocityAlong(tissue, from, to, threshold) {
  const th = threshold === undefined ? 0.5 : threshold;
  const i1 = tissue.idx(from[0], from[1], from[2]);
  const i2 = tissue.idx(to[0], to[1], to[2]);
  let t1 = null, t2 = null;

  for (let s = 0; s < 8000; s++) {
    if (t1 === null && tissue.Vm[i1] > th) t1 = tissue.time();
    if (t2 === null && tissue.Vm[i2] > th) t2 = tissue.time();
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
