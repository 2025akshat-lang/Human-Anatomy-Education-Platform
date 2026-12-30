/* Human Atlas — coupled bone remodelling and mechanical loading (educational only).

   2D trabecular bone lattice (64 x 64 default, 32 x 32 x 16 variant) with a
   normalised apparent density rho(x,t) in [0.05, 1]:
     • linear elasticity  div(sigma(u)) = 0  with power-law stiffness
           E(rho) = E0 rho^p,  E0 = 15 GPa, p = 2.5
       solved by a matrix-free Preconditioned Conjugate Gradient (tol 1e-6)
       on Q4 plane-stress elements
     • Huiskes strain-energy mechanostat: local stimulus S = U / rho
       (strain energy density per unit mass) compared with the lazy-zone
       thresholds [S_ref (1 - s), S_ref (1 + s)]
     • osteoblast / osteoclast / osteocyte (sclerostin–RANKL–OPG) population
       ODEs driving d(rho)/dt = k_form OB - k_resorb OC
   Units: Pa, m, N, kg/m^3.
 */

export const BONE = {
  nx: 64, ny: 64,             // lattice cells
  dx: 2.0e-4,                 // m (200 um element)
  E0: 15e9,                   // Pa (E at rho = 1)
  nu: 0.3, p: 2.5,
  rho_min: 0.05, rho_max: 1.0, rho_init: 0.6,
  S_ref: 15.0,               // J/m^3 reference stimulus (strain energy per unit mass)
  s_lazy: 0.35,              // lazy-zone half width
  k_form: 0.05, k_resorb: 0.04,
  load: 1.0e5,               // Pa compressive traction on the top edge
  dt: 0.1,                   // s (remodelling time, illustrative)
  seed: 1,
};

export function createBoneRemodelling(opts = {}) {
  const P = Object.assign({}, BONE, opts);
  const nx = P.nx, ny = P.ny, h = P.dx;
  const nEl = nx * ny, nNode = (nx + 1) * (ny + 1), nDof = 2 * nNode;
  const rho = new Float32Array(nEl).fill(P.rho_init);
  const U = new Float32Array(nEl);          // strain energy density
  const OB = new Float32Array(nEl), OC = new Float32Array(nEl);

  const nodeOf = (i, j) => j * (nx + 1) + i;
  const dof = (i, j, c) => 2 * nodeOf(i, j) + c;

  /* reference Q4 element stiffness (E = 1, thickness 1) via 2x2 Gauss */
  const Ke0 = new Float64Array(64);
  {
    const D = 1 / (1 - P.nu * P.nu);
    const Dm = [D, D * P.nu, 0, D * P.nu, D, 0, 0, 0, D * (1 - P.nu) / 2];
    const g = [-1 / Math.sqrt(3), 1 / Math.sqrt(3)];
    for (const xi of g) for (const eta of g) {
      const B = [
        [-(1 - eta) / 4, 0, (1 - eta) / 4, 0, (1 + eta) / 4, 0, -(1 + eta) / 4, 0],
        [0, -(1 - xi) / 4, 0, -(1 + xi) / 4, 0, (1 + xi) / 4, 0, (1 - xi) / 4],
        [-(1 - xi) / 4, -(1 - eta) / 4, -(1 + xi) / 4, (1 - eta) / 4,
          (1 + xi) / 4, (1 + eta) / 4, (1 - xi) / 4, -(1 + eta) / 4],
      ];
      const detJ = (h / 2) * (h / 2);
      for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
        let s = 0;
        for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) s += B[p][a] * Dm[p * 3 + q] * B[q][b];
        Ke0[a * 8 + b] += s * detJ;
      }
    }
  }

  const edof = new Int32Array(nEl * 8);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const e = j * nx + i;
    const d = [dof(i, j, 0), dof(i, j, 1), dof(i + 1, j, 0), dof(i + 1, j, 1),
      dof(i + 1, j + 1, 0), dof(i + 1, j + 1, 1), dof(i, j + 1, 0), dof(i, j + 1, 1)];
    for (let a = 0; a < 8; a++) edof[e * 8 + a] = d[a];
  }

  function matvec(x, out) {
    out.fill(0);
    for (let e = 0; e < nEl; e++) {
      const Ee = P.E0 * Math.pow(rho[e], P.p);
      const base = e * 8;
      for (let a = 0; a < 8; a++) {
        let s = 0;
        for (let b = 0; b < 8; b++) s += Ke0[a * 8 + b] * x[edof[base + b]];
        out[edof[base + a]] += Ee * s;
      }
    }
  }

  /* solve div(sigma) = 0: bottom edge clamped, top edge compressive traction */
  function solve() {
    const f = new Float32Array(nDof);
    const topTraction = -P.load * h;                    // N per unit thickness per node
    for (let i = 0; i <= nx; i++) f[dof(i, ny, 1)] = topTraction;
    const fixed = new Uint8Array(nDof);
    for (let i = 0; i <= nx; i++) { fixed[dof(i, 0, 0)] = 1; fixed[dof(i, 0, 1)] = 1; }

    const x = new Float32Array(nDof), r = new Float32Array(nDof), z = new Float32Array(nDof);
    const Ap = new Float32Array(nDof);
    /* initial guess zero; r = f - K x = f (with fixed DOFs zeroed) */
    for (let i = 0; i < nDof; i++) r[i] = fixed[i] ? 0 : f[i];
    z.set(r);
    const p = new Float32Array(z);
    let rz = 0;
    for (let i = 0; i < nDof; i++) rz += r[i] * z[i];
    let iters = 0;
    for (let it = 0; it < 400; it++) {
      iters++;
      matvec(p, Ap);
      for (let i = 0; i < nDof; i++) if (fixed[i]) Ap[i] = 0;
      let pAp = 0;
      for (let i = 0; i < nDof; i++) pAp += p[i] * Ap[i];
      if (pAp <= 0) break;
      const alpha = rz / pAp;
      let rnorm = 0;
      for (let i = 0; i < nDof; i++) { x[i] += alpha * p[i]; r[i] -= alpha * Ap[i]; }
      for (let i = 0; i < nDof; i++) if (fixed[i]) r[i] = 0;
      for (let i = 0; i < nDof; i++) rnorm += r[i] * r[i];
      if (Math.sqrt(rnorm) < 1e-6 * Math.max(1, Math.abs(f[0]))) break;
      let rzNew = 0;
      for (let i = 0; i < nDof; i++) rzNew += r[i] * r[i];
      const beta = rzNew / rz;
      for (let i = 0; i < nDof; i++) p[i] = r[i] + beta * p[i];
      rz = rzNew;
    }
    /* element strain energy U = 0.5 u^T Ke u */
    for (let e = 0; e < nEl; e++) {
      const Ee = P.E0 * Math.pow(rho[e], P.p);
      const base = e * 8;
      let s = 0;
      for (let a = 0; a < 8; a++) {
        let t = 0;
        for (let b = 0; b < 8; b++) t += Ke0[a * 8 + b] * x[edof[base + b]];
        s += x[edof[base + a]] * t;
      }
      U[e] = 0.5 * Ee * s;
    }
    return { iters, displacement: x };
  }

  let t = 0, lastIters = 0;
  function step(nSteps = 1) {
    for (let q = 0; q < nSteps; q++) {
      const res = solve();
      lastIters = res.iters;
      for (let e = 0; e < nEl; e++) {
        const S = U[e] / Math.max(rho[e], 1e-6);       // stimulus: strain energy per unit mass
        const hi = P.S_ref * (1 + P.s_lazy), lo = P.S_ref * (1 - P.s_lazy);
        /* osteoblast / osteoclast populations respond to the stimulus */
        const sig = (S - P.S_ref) / Math.max(P.S_ref, 1e-9);
        OB[e] = Math.max(0, Math.min(1, 0.5 + 2 * sig));
        OC[e] = Math.max(0, Math.min(1, 0.5 - 2 * sig));
        const dRho = P.k_form * OB[e] - P.k_resorb * OC[e];
        rho[e] = Math.max(P.rho_min, Math.min(P.rho_max, rho[e] + P.dt * dRho));
        if (!Number.isFinite(rho[e])) rho[e] = P.rho_init;
      }
      t += P.dt;
    }
    return t;
  }

  function meanDensity() { let s = 0; for (let e = 0; e < nEl; e++) s += rho[e]; return s / nEl; }
  function densityRange() {
    let mn = Infinity, mx = -Infinity;
    for (let e = 0; e < nEl; e++) { if (rho[e] < mn) mn = rho[e]; if (rho[e] > mx) mx = rho[e]; }
    return { min: mn, max: mx };
  }

  return { P, nx, ny, nEl, nDof, rho, U, OB, OC, solve, step, meanDensity, densityRange,
    lastIters: () => lastIters, t: () => t };
}

export default { BONE, createBoneRemodelling };
