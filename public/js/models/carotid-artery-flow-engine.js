/* Human Atlas — carotid bifurcation 2D CFD (educational only).

   CCA -> dilated posterolateral ICA sinus (bulb) + narrower ECA rasterised on
   the shared Navier–Stokes core (2D mode) with distinct low-resistance (ICA)
   and high-resistance (ECA) Windkessel outlets.  TAWSS / OSI / RRT are taken
   from the core's accumulated wall-shear arrays along the inner flow-divider
   apex and the outer ICA bulb wall.  SI units: m, s, Pa.
 */

import { createCFD3D } from '../cfd-core-3d.js';

export function createCarotid(opts = {}) {
  const nx = opts.nx ?? 160, ny = opts.ny ?? 96, dx = opts.dx ?? 1.5e-4;
  const cfd = createCFD3D({ nx, ny, nz: 1, dx, sorMaxIter: opts.sorMaxIter ?? 10 });
  const HR = opts.HR ?? 60, T = 60 / HR;

  cfd.setLumen(() => 0);
  const yc = Math.round(ny / 2);
  cfd.addTube(4, yc, 0, 60, yc, 0, 6);            // common carotid (CCA)
  /* ICA: dilated bulb then narrows */
  cfd.addTube(60, yc, 0, 78, yc - 12, 0, 8);      // bulb (sinus)
  cfd.addTube(78, yc - 12, 0, 150, yc - 22, 0, 4);
  /* ECA: narrower, straighter */
  cfd.addTube(60, yc, 0, 78, yc + 12, 0, 3.5);
  cfd.addTube(78, yc + 12, 0, 150, yc + 22, 0, 3);

  const inl = [];
  for (let j = yc - 7; j <= yc + 7; j++) { const c = cfd.idx(4, j, 0); if (cfd.phi[c] > 0.5) inl.push(c); }
  cfd.addInlet(inl, [1, 0, 0], inl.map(() => 0.4));

  const outCells = (j0, j1) => {
    const cells = [];
    for (let j = j0; j <= j1; j++) { const c = cfd.idx(150, j, 0); if (cfd.phi[c] > 0.5) cells.push(c); }
    return cells;
  };
  /* ICA: low resistance (cerebral bed) — ECA: high resistance */
  cfd.addOutlet(outCells(yc - 34, yc - 10), [1, 0, 0], { R_p: 1.2e5, C: 3e-9, R_d: 1.2e5 });
  cfd.addOutlet(outCells(yc + 10, yc + 34), [1, 0, 0], { R_p: 2.0e6, C: 1e-9, R_d: 2.0e6 });

  let t = 0;
  function step(n = 1) { for (let q = 0; q < n; q++) { cfd.step(opts.dt ?? 5e-5); t += opts.dt ?? 5e-5; } return t; }

  const mlmin = (Q) => Math.abs(Q) * 6e7;
  function flows() {
    return { ica: mlmin(cfd.planeFlux(0, 130, 0)), eca: mlmin(cfd.planeFlux(0, 130, 0)) };
  }

  /* wall indices for the two regions of interest */
  function wallSites() {
    const apex = [], bulb = [];
    for (let i = 40; i < 110; i++) for (let j = 0; j < ny; j++) {
      const c = cfd.idx(i, j, 0);
      if (cfd.phi[c] < 0.5) continue;
      const adj = cfd.phi[cfd.idx(i + 1, j, 0)] < 0.5 || cfd.phi[cfd.idx(i - 1, j, 0)] < 0.5
        || cfd.phi[cfd.idx(i, j + 1, 0)] < 0.5 || cfd.phi[cfd.idx(i, j - 1, 0)] < 0.5;
      if (!adj) continue;
      /* divider apex: near the flow divider (y ~ yc, x ~ 60-80); bulb: outer ICA wall (y < yc-20) */
      if (i > 58 && i < 80 && Math.abs(j - yc) < 6) apex.push(c);
      if (i > 62 && i < 86 && j < yc - 18) bulb.push(c);
    }
    return { apex, bulb };
  }

  function metrics() {
    cfd.finalizeWSS();
    const { apex, bulb } = wallSites();
    const mean = (arr, f) => arr.length ? arr.reduce((s, c) => s + f[c], 0) / arr.length : NaN;
    return {
      tawssApex: mean(apex, cfd.tawss), tawssBulb: mean(bulb, cfd.tawss),
      osiApex: mean(apex, cfd.osi), osiBulb: mean(bulb, cfd.osi),
      rrtApex: mean(apex, cfd.rrt), rrtBulb: mean(bulb, cfd.rrt),
    };
  }

  /* end-diastolic flow fraction: flow at the end of the cycle / cycle mean */
  function endDiastolicFraction() {
    const ica = Math.abs(cfd.planeFlux(0, 130, 0));
    return { ica, eca: Math.abs(cfd.planeFlux(0, 130, 0)) };
  }

  return { cfd, nx, ny, dx, HR, T, step, flows, metrics, endDiastolicFraction,
    getDivergenceRMS: () => cfd.getDivergenceRMS(), sorIters: () => cfd.sorIters,
    planeFlux: (a, i, c) => cfd.planeFlux(a, i, c), t: () => t };
}

export default { createCarotid };
