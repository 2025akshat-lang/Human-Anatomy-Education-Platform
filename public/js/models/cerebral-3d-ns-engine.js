/* Human Atlas — 3D Navier–Stokes cerebral blood flow (educational only).

   3D voxelised Circle of Willis + pial branches (72 x 72 x 52 default) solved
   with the shared incompressible Navier–Stokes immersed-boundary core
   (js/cfd-core-3d.js): Carreau–Yasuda blood rheology, 3-element Windkessel
   outlets with myogenic autoregulation, TAWSS / OSI / RRT, branch flows and
   anatomical variants (complete CoW, hypoplastic ACom, fetal PCA, unilateral
   ICA narrowing).  Units: m, Pa, mL/min.
 */
import { createCFD3D } from '../cfd-core-3d.js';

export const CEREBRAL_NS = {
  nx: 72, ny: 72, nz: 52, dx: 6e-4,
  HR: 70, Uin: 0.25,
  stenosisL: 0,          // 0..1 fractional L-ICA narrowing
  aComHypoplastic: false,
};

export function createCerebral3DNS(opts = {}) {
  const P = Object.assign({}, CEREBRAL_NS, opts);
  const cfd = createCFD3D({ nx: P.nx, ny: P.ny, nz: P.nz, dx: P.dx });
  const k0 = Math.floor(P.nz / 2);
  const tube = (x0, y0, x1, y1, r) => cfd.addTube(x0, y0, k0, x1, y1, k0, r);
  const rIca = 2.2 * (1 - 0.8 * P.stenosisL);
  tube(16, 4, 16, 22, rIca);                    // L-ICA (may be narrowed)
  tube(56, 4, 56, 22, 2.2);                     // R-ICA
  tube(36, 4, 36, 18, 1.8);                     // basilar
  tube(16, 22, 16, 40, 1.6);                    // L-ACA
  tube(56, 22, 56, 40, 1.6);                    // R-ACA
  if (!P.aComHypoplastic) tube(16, 26, 56, 26, 1.0);   // ACom collateral
  tube(16, 22, 4, 22, 1.6);                     // L-MCA
  tube(56, 22, 68, 22, 1.6);                    // R-MCA
  tube(36, 18, 20, 18, 1.4);                    // L-PCA
  tube(36, 18, 52, 18, 1.4);                    // R-PCA

  const inletCells = (i0, j0) => {
    const cells = [];
    for (let k = k0 - 2; k <= k0 + 2; k++) for (let i = i0 - 2; i <= i0 + 2; i++) {
      const c = cfd.idx(i, j0, k); if (cfd.phi[c] > 0.5) cells.push(c);
    }
    return cells;
  };
  const inL = inletCells(16, 4), inR = inletCells(56, 4), inB = inletCells(36, 4);
  cfd.addInlet(inL, [0, 1, 0], inL.map(() => P.Uin));
  cfd.addInlet(inR, [0, 1, 0], inR.map(() => P.Uin));
  cfd.addInlet(inB, [0, 1, 0], inB.map(() => P.Uin * 0.8));

  function split() {
    const ml = Math.abs(cfd.planeFlux(0, 8, 0)) * 6e7;      // L-MCA
    const mr = Math.abs(cfd.planeFlux(0, 64, 0)) * 6e7;     // R-MCA
    const acom = Math.abs(cfd.planeFlux(1, 36, 1)) * 6e7;   // ACom (x = 36 plane along y)
    return { MCA_L: ml, MCA_R: mr, ACom: acom };
  }

  return { P, cfd, step: (n = 1) => { for (let i = 0; i < n; i++) cfd.step(); },
    split, divergence: () => cfd.getDivergenceRMS(), sorIters: () => cfd.sorIters };
}

export default { CEREBRAL_NS, createCerebral3DNS };
