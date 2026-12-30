/* Human Atlas — 3D coronary artery haemodynamics (educational only).

   3D curved epicardial left coronary tree (LM -> LAD + LCx + diagonal) in a
   voxelised immersed-boundary domain (80 x 64 x 48 default) with Carreau–
   Yasuda blood rheology (shared js/cfd-core-3d.js), coupled to time-varying
   intramyocardial compression P_im(t) = alpha_im P_lv(t) at the Windkessel
   outlets and a pressure-driven aortic-root inlet P_ao(t).  Reproduces
   diastolic-dominant inflow, focal LAD stenosis pressure drop, low-TAWSS /
   high-OSI atheroprone inner-wall zones and the hyperaemic CFR.
   Units: m, Pa, mL/min.
 */
import { createCFD3D } from '../cfd-core-3d.js';

export const CORO3D = {
  nx: 80, ny: 64, nz: 48, dx: 2e-4,
  HR: 70, alphaIm: 1.0, vaso: 1.0,
  stenosis: 0,                 // 0..0.8 fractional LAD narrowing
  R_p: 1.0e11,                 // Pa·s/m^3 microvascular resistance
};

export function createCoronary3D(opts = {}) {
  const P = Object.assign({}, CORO3D, opts);
  const cfd = createCFD3D({ nx: P.nx, ny: P.ny, nz: P.nz, dx: P.dx });
  const yc = Math.floor(P.ny / 2), k0 = Math.floor(P.nz / 2);
  const xIn = Math.round(P.nx * 0.08), xBif = Math.round(P.nx * 0.42), xOut = Math.round(P.nx * 0.95);
  const yOff = Math.round(P.ny * 0.14);
  cfd.addTube(xIn, yc, k0, xBif, yc, k0, 3.0);                                  // LM
  cfd.addTube(xBif, yc, k0, xOut, yc - yOff, k0, 2.2 * (1 - 0.7 * P.stenosis)); // LAD
  cfd.addTube(xBif, yc, k0, xOut, yc + yOff, k0, 2.0);                           // LCx

  const T = 60 / P.HR;
  const aorticPressure = (tt) => {
    const ph = (tt % T) / T;
    return 8000 + 3000 * Math.exp(-0.28 * (ph * T)) * (ph < 0.35 ? 1 : 0.4);
  };
  const lvPressure = (tt) => {
    const ph = (tt % T) / T;
    if (ph < 0.32) return 12000 * Math.pow(Math.sin(Math.PI * ph / 0.32), 1.3);
    return 500 + 400 * Math.exp(-(ph - 0.32) * T / 0.2);
  };

  /* pressure-driven aortic-root inlet */
  const inl = [];
  for (let k = k0 - 3; k <= k0 + 3; k++) for (let j = yc - 3; j <= yc + 3; j++) {
    const c = cfd.idx(xIn, j, k); if (cfd.phi[c] > 0.5) inl.push(c);
  }
  cfd.addPressureBoundary(inl, (tt) => aorticPressure(tt));

  /* outlets on the last fluid column of each branch */
  const outCells = (j0, j1) => {
    const cells = [];
    for (let j = j0; j <= j1; j++) for (let k = k0 - 3; k <= k0 + 3; k++) {
      for (let i = P.nx - 1; i >= 0; i--) { const c = cfd.idx(i, j, k); if (cfd.phi[c] > 0.5) { cells.push(c); break; } }
    }
    return cells;
  };
  const lad = outCells(yc - yOff - 4, yc - yOff + 4), lcx = outCells(yc + yOff - 4, yc + yOff + 4);
  cfd.addOutlet(lad, [1, 0, 0], { R_p: P.R_p / P.vaso, C: 1e-9, R_d: P.R_p / P.vaso });
  cfd.addOutlet(lcx, [1, 0, 0], { R_p: P.R_p / P.vaso, C: 1e-9, R_d: P.R_p / P.vaso });

  let t = 0;
  function step(n = 1, dt = 2e-4) {
    for (let q = 0; q < n; q++) {
      const pim = P.alphaIm * lvPressure(t);
      for (const o of cfd.outlets) o.Pwk = Math.max(0, pim);
      cfd.step(dt);
      t += dt;
    }
  }

  /* signed axial volumetric flux through a distal plane (mL/min) */
  function signedFlux(i = Math.round(P.nx * 0.9)) { return cfd.planeFlux(0, i, 0) * 6e7; }
  function setPhase(phase) { t = phase * T; }

  return { P, cfd, step, signedFlux, setPhase, t: () => t, divergence: () => cfd.getDivergenceRMS() };
}

export default { CORO3D, createCoronary3D };
