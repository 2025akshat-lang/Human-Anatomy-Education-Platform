import { reactionU, reactionV, ALIEV_PANFILOV } from './ionic-model.js';
import { makeOperator, solveCG } from './elliptic-solver.js';

/* Bidomain reaction-diffusion.

   The monodomain model treats the tissue as one continuous excitable medium.
   That is an approximation. In reality there are two domains -- inside the
   cells and outside them -- with different conductivities, and the electrode
   on the body surface measures the potential in the OUTER one.

   The bidomain equations:

       div( (Di + De) grad phi_e ) = - div( Di grad Vm )
       dVm/dt = div( Di grad (Vm + phi_e) ) - I_ion

   The first is elliptic and must be solved every timestep, which is why
   bidomain costs roughly an order of magnitude more than monodomain.

   A known analytic result makes this testable: when the anisotropy ratios of
   the two domains are EQUAL, the system collapses to a monodomain with an
   effective conductivity Di/(1+lambda), where lambda = De/Di. So the
   conduction velocity must fall by exactly sqrt(1+lambda). That prediction is
   asserted in the tests, which is the only honest way to know the two coupled
   fields are actually solving the right thing. */

export function createBidomain(options) {
  const o = options || {};
  const nx = o.nx || 16;
  const ny = o.ny || 16;
  const nz = o.nz || 16;
  const dx = o.dx === undefined ? 0.025 : o.dx;
  const Di = o.Di === undefined ? 0.0016 : o.Di;
  const De = o.De === undefined ? 0.0016 : o.De;
  const params = o.params || ALIEV_PANFILOV;
  const dt = o.dt === undefined ? 0.03 : o.dt;
  const iterations = o.iterations === undefined ? 40 : o.iterations;
  /* 'jacobi' keeps the original fixed-sweep relaxation; 'cg' solves the
     elliptic equation properly each step. The CG path costs more per step but
     removes the small-lambda under-prediction entirely. */
  const solver = o.solver === undefined ? 'jacobi' : o.solver;
  const cgTolerance = o.cgTolerance === undefined ? 1e-8 : o.cgTolerance;
  const cgMaxIterations = o.cgMaxIterations === undefined ? 300 : o.cgMaxIterations;

  const n = nx * ny * nz;
  const nxy = nx * ny;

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
  const G = Di + De;
  const ratio = Di / G;

  /* Neighbour sum for a 3D seven-point stencil, with a no-flux boundary: a
     missing neighbour is replaced by the cell itself, which zeroes the flux. */
  function sumNeighbours(field, x, y, z, i) {
    const c = field[i];
    let s = 0;
    s += (x > 0) ? field[i - 1] : c;
    s += (x < nx - 1) ? field[i + 1] : c;
    s += (y > 0) ? field[i - nx] : c;
    s += (y < ny - 1) ? field[i + nx] : c;
    s += (z > 0) ? field[i - nxy] : c;
    s += (z < nz - 1) ? field[i + nxy] : c;
    return s;
  }

  /* Jacobi relaxation for the elliptic equation. A handful of sweeps per
     timestep rather than a full solve: the potential field is smooth and
     changes slowly, so it tracks well enough, and this is what makes bidomain
     affordable at all. */
  /* The exact operator for the CG path: same stencil, same conductances. */
  let cgOperator = null;
  let cgWork = null;
  let lastCg = null;

  function buildCgOperator() {
    return makeOperator(n, (i) => {
      const x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / nxy);
      const f = [];
      if (x > 0) f.push({ j: i - 1, g: G });
      if (x < nx - 1) f.push({ j: i + 1, g: G });
      if (y > 0) f.push({ j: i - nx, g: G });
      if (y < ny - 1) f.push({ j: i + nx, g: G });
      if (z > 0) f.push({ j: i - nxy, g: G });
      if (z < nz - 1) f.push({ j: i + nxy, g: G });
      return f;
    });
  }

  function solvePhiEExact() {
    if (!cgOperator) { cgOperator = buildCgOperator(); cgWork = new Float64Array(n); }

    /* right-hand side: - div(Di grad Vm), which sums to zero by construction */
    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const i = z * nxy + y * nx + x;
          const sumV = sumNeighbours(Vm, x, y, z, i);
          cgWork[i] = -Di * (sumV - 6 * Vm[i]);
        }
      }
    }

    const result = solveCG(cgOperator, cgWork, phiE, {
      tolerance: cgTolerance,
      maxIterations: cgMaxIterations
    });
    lastCg = { iterations: result.iterations, residual: result.residual, converged: result.converged };
  }

  function solvePhiE() {
    if (solver === 'cg') { solvePhiEExact(); return; }
    for (let it = 0; it < iterations; it++) {
      for (let z = 0; z < nz; z++) {
        for (let y = 0; y < ny; y++) {
          for (let x = 0; x < nx; x++) {
            const i = z * nxy + y * nx + x;
            const sumPhi = sumNeighbours(phiE, x, y, z, i);
            const sumV = sumNeighbours(Vm, x, y, z, i);
            phiNext[i] = (sumPhi + ratio * (sumV - 6 * Vm[i])) / 6;
          }
        }
      }
      phiE.set(phiNext);
    }
  }

  function step() {
    solvePhiE();

    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const i = z * nxy + y * nx + x;

          const sumV = sumNeighbours(Vm, x, y, z, i);
          const sumPhi = sumNeighbours(phiE, x, y, z, i);

          /* div(Di grad(Vm + phi_e)) */
          const diffusion = Di * ((sumV - 6 * Vm[i]) + (sumPhi - 6 * phiE[i])) * invDx2;

          dV[i] = diffusion + reactionU(Vm[i], v[i], params);
          dv[i] = reactionV(Vm[i], v[i], params);
        }
      }
    }

    for (let i = 0; i < n; i++) {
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

  function reset() {
    Vm.fill(0); v.fill(0); phiE.fill(0); time = 0; steps = 0;
  }

  function stimulusSlab(zFrom, zTo, amplitude) {
    const amp = amplitude === undefined ? 1 : amplitude;
    for (let z = zFrom; z <= zTo; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) Vm[idx(x, y, z)] = amp;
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

  /* Effective conductivity the equivalent monodomain would need, and the
     velocity ratio the equal-anisotropy result predicts. */
  /* Equal anisotropy ratios: phi_e = -Vm/(1+lambda), so the term that
     actually drives Vm is Di * lambda/(1+lambda). The velocity ratio against
     a monodomain at the same Di is therefore sqrt(lambda/(1+lambda)). */
  function effectiveConductivity() {
    const lambda = De / Di;
    return Di * lambda / (1 + lambda);
  }
  function predictedVelocityRatio() {
    const lambda = De / Di;
    return Math.sqrt(lambda / (1 + lambda));
  }

  return {
    nx, ny, nz, dx, dt, Di, De, params, iterations, solver,
    cgStats: () => lastCg,
    Vm, v, phiE,
    idx, step, run, reset, stimulusSlab, activity,
    extracellularRange, effectiveConductivity, predictedVelocityRatio,
    time: () => time,
    steps: () => steps,
    anisotropyRatio: De / Di
  };
}

/* Conduction velocity along the z axis, by timing two threshold crossings. */
export function bidomainVelocity(tissue, x, y, z1, z2, threshold) {
  const th = threshold === undefined ? 0.5 : threshold;
  const i1 = tissue.idx(x, y, z1);
  const i2 = tissue.idx(x, y, z2);
  let t1 = null, t2 = null;

  for (let s = 0; s < 8000; s++) {
    if (t1 === null && tissue.Vm[i1] > th) t1 = tissue.time();
    if (t2 === null && tissue.Vm[i2] > th) t2 = tissue.time();
    if (t1 !== null && t2 !== null) break;
    tissue.step();
  }
  if (t1 === null || t2 === null) return null;
  const dist = Math.abs(z2 - z1) * tissue.dx;
  const dtms = t2 - t1;
  if (dtms <= 0) return null;
  return (dist / dtms) * 1000;
}
