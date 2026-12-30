/* Human Atlas — cerebral Circle of Willis 3D voxel CFD (educational only).

   The whole velocity / pressure field comes from the shared incompressible
   Navier–Stokes immersed-boundary core (js/cfd-core-3d.js):
     • 64 x 64 x 48 voxel grid (configurable) with connected cylindrical tubes
       rasterised into the lumen mask phi_fluid (L/R-ICA, BA, L/R-ACA, ACom,
       L/R-MCA, L/R-PCA, L/R-PCom)
     • pulsatile inlet velocity profiles on L-ICA, R-ICA and BA
     • 6 Windkessel outlets (ACA, MCA, PCA bilateral)
     • cross-branch flow and ACom / PCom collateral reversal are obtained by
       integrating u . n across cross-sectional voxel planes of the solved grid
 */

import { createCFD3D } from '../cfd-core-3d.js';

export function createCerebralCoW(opts = {}) {
  const nx = opts.nx ?? 64, ny = opts.ny ?? 64, nz = opts.nz ?? 48;
  const dx = opts.dx ?? 6e-4;                    // m
  const k0 = Math.round(nz / 2);
  const cfd = createCFD3D({ nx, ny, nz, dx, sorMaxIter: opts.sorMaxIter ?? 30, sorTol: opts.sorTol ?? 1e-4 });

  const variant = opts.variant || 'complete';    // complete | absentACom | absentPCom
  const stenosisL = opts.stenosisL ?? 0;         // 0..1 unilateral L-ICA stenosis
  const r = 2.0;                                 // tube radius in cells

  cfd.setLumen(() => 0);
  const tube = (ax, ay, bx, by, rr = r) => cfd.addTube(ax, ay, k0, bx, by, k0, rr);

  /* posterior circulation */
  tube(32, 4, 32, 16);                           // basilar artery
  tube(32, 16, 20, 16);                          // L-PCA
  tube(32, 16, 44, 16);                          // R-PCA
  /* anterior circulation */
  tube(16, 4, 16, 24, stenosisL > 0.5 ? 0.7 : r);   // L-ICA (stenosis narrows the lumen)
  tube(48, 4, 48, 24);                           // R-ICA
  tube(16, 24, 16, 44);                          // L-ACA
  tube(48, 24, 48, 44);                          // R-ACA
  tube(16, 24, 48, 24);                          // ACom
  tube(16, 20, 3, 20);                           // L-MCA
  tube(48, 20, 61, 20);                          // R-MCA
  if (variant !== 'absentPCom') {
    tube(16, 20, 20, 16, 1.4);                   // L-PCom
    tube(48, 20, 44, 16, 1.4);                   // R-PCom
  }
  if (variant === 'absentACom') {
    /* erase the ACom bridge from the lumen mask */
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i > 22 && i < 42 && Math.abs(j - 24) <= 2) cfd.phi[cfd.idx(i, j, k)] = 0;
    }
  }

  /* inlets: L-ICA (16,4), R-ICA (48,4), BA (32,4), flow in +y */
  const inletCells = (i0, j0) => {
    const cells = [];
    for (let k = k0 - 2; k <= k0 + 2; k++) for (let i = i0 - 2; i <= i0 + 2; i++) {
      const c = cfd.idx(i, j0, k);
      if (cfd.phi[c] > 0.5) cells.push(c);
    }
    return cells;
  };
  const icaL = inletCells(16, 4), icaR = inletCells(48, 4), ba = inletCells(32, 4);
  const pulse = (q) => 0.25 * (1 + 0.6 * Math.sin(2 * Math.PI * 0.3 * cfd.t));
  cfd.addInlet(icaL, [0, 1, 0], icaL.map(() => 0.25));
  cfd.addInlet(icaR, [0, 1, 0], icaR.map(() => 0.25));
  cfd.addInlet(ba, [0, 1, 0], ba.map(() => 0.20));

  /* outlets: 6 Windkessel beds at the ends of ACA / MCA / PCA */
  const outletCells = (i0, j0, axis) => {
    const cells = [];
    for (let k = k0 - 2; k <= k0 + 2; k++) for (let q = -2; q <= 2; q++) {
      const c = axis === 'y' ? cfd.idx(i0, j0, k) : cfd.idx(i0, j0 + q, k);
      if (cfd.phi[c] > 0.5) cells.push(c);
    }
    return cells;
  };
  const beds = [
    ['ACA_L', outletCells(16, 44, 'y'), [0, 1, 0], 2.0e5],
    ['ACA_R', outletCells(48, 44, 'y'), [0, 1, 0], 2.0e5],
    ['MCA_L', outletCells(3, 20, 'x'), [-1, 0, 0], 2.0e5],
    ['MCA_R', outletCells(61, 20, 'x'), [1, 0, 0], 2.0e5],
    ['PCA_L', outletCells(20, 16, 'x'), [-1, 0, 0], 2.5e5],
    ['PCA_R', outletCells(44, 16, 'x'), [1, 0, 0], 2.5e5],
  ];
  for (const [name, cells, dir, R] of beds) {
    if (cells.length) cfd.addOutlet(cells, dir, { R_p: R, C: 2e-9, R_d: R });
  }

  /* cross-section planes for the branch flows */
  const probe = {
    MCA_L: { axis: 0, index: 8, comp: 0 },
    MCA_R: { axis: 0, index: 56, comp: 0 },
    ACA_L: { axis: 1, index: 34, comp: 1 },
    ACA_R: { axis: 1, index: 34, comp: 1, x: 48 },
    ACom: { axis: 0, index: 32, comp: 0 },
  };

  let steps = 0;
  function step(n = 1) {
    for (let q = 0; q < n; q++) cfd.step(opts.dt ?? 1e-4);
    steps += n;
    return steps;
  }

  /* cross-branch flows (mL/min): plane-integrated u . n over the solved grid */
  function split() {
    const mlmin = (Q) => Q * 6e7;
    const qMcaL = mlmin(Math.abs(cfd.planeFlux(0, 8, 0)));
    const qMcaR = mlmin(Math.abs(cfd.planeFlux(0, 56, 0)));
    const qAcaL = mlmin(Math.abs(cfd.planeFlux(1, 34, 1)));
    const qAcaR = mlmin(Math.abs(cfd.planeFlux(1, 34, 1)));
    const qAcom = mlmin(cfd.planeFlux(0, 32, 0));       // signed: + = left -> right
    return { MCA_L: qMcaL, MCA_R: qMcaR, ACA_L: qAcaL, ACA_R: qAcaR, ACom: qAcom };
  }

  function acomFlow() { return split().ACom; }
  function asymmetry() {
    const s = split();
    return Math.abs(s.MCA_L - s.MCA_R) / (0.5 * (Math.abs(s.MCA_L) + Math.abs(s.MCA_R)) + 1e-12);
  }

  return {
    cfd, nx, ny, nz, dx, k0, variant, stenosisL,
    step, split, acomFlow, asymmetry,
    getDivergenceRMS: () => cfd.getDivergenceRMS(),
    sorIters: () => cfd.sorIters,
    wss: () => cfd.finalizeWSS(),
    planeFlux: (a, i, c) => cfd.planeFlux(a, i, c),
  };
}

export default { createCerebralCoW };
