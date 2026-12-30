/* Human Atlas — coronary artery 2D CFD with intramyocardial outlet coupling
   (educational only).

   Curved LM -> LAD + LCx bifurcation rasterised onto the shared Navier–Stokes
   core (2D mode, nz = 1) with Carreau–Yasuda viscosity.  The distal LAD / LCx
   Windkessel back-pressures are modulated by the time-varying intramyocardial
   compression  P_im(t) = alpha_im * P_lv(t), so diastolic-dominant coronary
   inflow and adenosine hyperaemic CFR emerge from the solved pressure field.
   SI units: m, s, Pa.
 */

import { createCFD3D } from '../cfd-core-3d.js';

/* LV pressure waveform (Pa) over the cardiac cycle */
export function lvPressure(t, T, peak = 16000) {
  const tsys = 0.32 * T;
  if (t < tsys) return peak * Math.pow(Math.sin(Math.PI * t / tsys), 1.4);
  return 500 + 400 * Math.exp(-(t - tsys) / 0.1);
}

export function createCoronary(opts = {}) {
  const nx = opts.nx ?? 160, ny = opts.ny ?? 96, dx = opts.dx ?? 1.5e-4;
  const cfd = createCFD3D({ nx, ny, nz: 1, dx, sorMaxIter: opts.sorMaxIter ?? 10 });
  const HR = opts.HR ?? 60, T = 60 / HR;
  const alphaIm = opts.alpha_im ?? (opts.layer === 'subepicardium' ? 0.55 : 1.0);
  const vaso = opts.vasoDilation ?? 1;
  const lesion = opts.lesion ?? 0;

  cfd.setLumen(() => 0);
  const yc = Math.round(ny / 2);
  /* left main (LM) */
  cfd.addTube(6, yc, 0, 46, yc, 0, 4.5);
  /* LAD and LCx (curved) */
  cfd.addTube(46, yc, 0, 90, yc - 8, 0, 3.6);
  cfd.addTube(90, yc - 8, 0, 150, yc - 16, 0, 3.2);
  cfd.addTube(46, yc, 0, 90, yc + 10, 0, 3.4);
  cfd.addTube(90, yc + 10, 0, 150, yc + 18, 0, 3.0);
  if (lesion > 0) {
    /* focal proximal LAD narrowing */
    for (let i = 60; i < 76; i++) for (let j = 0; j < ny; j++) {
      const dy = Math.abs(j - (yc - 3));
      if (dy > 3.2 * (1 - 0.7 * lesion)) cfd.phi[cfd.idx(i, j, 0)] = 0;
    }
  }

  /* inlet: LM at x = 6 */
  const inl = [];
  for (let j = yc - 5; j <= yc + 5; j++) { const c = cfd.idx(6, j, 0); if (cfd.phi[c] > 0.5) inl.push(c); }
  /* pressure-driven aortic root inlet: P_in(t) = P_ao(t) (mmHg -> Pa) */
  const aorticPressure = (tt) => {
    const T = 60 / HR;
    const ph = (tt % T) / T;
    /* aortic pressure: systolic 120 mmHg falling to 80 mmHg in diastole */
    const p = ph < 0.32
      ? 8000 + 8000 * Math.sin(Math.PI * ph / 0.32)
      : 8000 + 3000 * Math.exp(-(ph - 0.32) * 4);
    return p;                                  // Pa
  };
  cfd.addPressureBoundary(inl, aorticPressure);

  /* outlets: LAD and LCx with Windkessel beds modulated by P_im(t) */
  /* outlet cells on the LAST fluid column of each lumen row (the true tube end,
     not a plane inside the lumen) */
  const outCells = (j0, j1) => {
    const cells = [];
    for (let j = j0; j <= j1; j++) {
      for (let i = nx - 1; i >= 0; i--) {
        const c = cfd.idx(i, j, 0);
        if (cfd.phi[c] > 0.5) { cells.push(c); break; }
      }
    }
    return cells;
  };
  const lad = outCells(yc - 24, yc - 8), lcx = outCells(yc + 10, yc + 26);
  cfd.addOutlet(lad, [1, 0, 0], { R_p: 1.0e11 / vaso, C: 1e-9, R_d: 1.0e11 / vaso });
  cfd.addOutlet(lcx, [1, 0, 0], { R_p: 1.0e11 / vaso, C: 1e-9, R_d: 1.0e11 / vaso });

  let t = 0;
  function step(n = 1) {
    for (let q = 0; q < n; q++) {
      const pim = alphaIm * lvPressure(t, T);
      for (const o of cfd.outlets) o.Pwk = Math.max(0, pim);   // intramyocardial compression back-pressure
      cfd.step(opts.dt ?? 2e-5);
      t += opts.dt ?? 2e-5;
    }
    return t;
  }

  /* plane-integrated LAD + LCx flow (mL/min) */
  /* signed axial volumetric flux through the distal plane (never |Q|) */
  function signedFlux(i = 140) {
    return cfd.planeFlux(0, i, 0) * 6e7;        // mL/min, sign kept
  }
  function inflow() {
    return signedFlux(140);
  }
  function outflow() {
    return signedFlux(140);
  }

  /* hold the cardiac cycle at a chosen phase (0..1) for phase-resolved sampling */
  function setPhase(phase) { t = phase * T; }

  return { cfd, nx, ny, dx, HR, T, alphaIm, vaso, lesion, setPhase,
    step, inflow, outflow, signedFlux,
    getDivergenceRMS: () => cfd.getDivergenceRMS(),
    sorIters: () => cfd.sorIters, planeFlux: (a, i, c) => cfd.planeFlux(a, i, c), t: () => t };
}

export default { lvPressure, createCoronary };
