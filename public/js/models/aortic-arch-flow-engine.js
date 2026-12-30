/* Human Atlas — aortic arch 3D CFD with discrete curl helicity (educational only).

   Curved ascending aorta -> arch (BCA, LCCA, LSA) -> descending thoracic aorta
   rasterised on the shared 3D Navier–Stokes core with Carreau–Yasuda viscosity
   and 4 Windkessel outlets.  Helicity density  H_k = u · curl(u)  is computed
   from the finite-difference curl of the solved 3D velocity grid.
   SI units: m, s, Pa.
 */

import { createCFD3D } from '../cfd-core-3d.js';

export function createAorticArch(opts = {}) {
  const nx = opts.nx ?? 48, ny = opts.ny ?? 36, nz = opts.nz ?? 40;
  const dx = opts.dx ?? 1.2e-3;
  const cfd = createCFD3D({ nx, ny, nz, dx, sorMaxIter: opts.sorMaxIter ?? 10 });
  const mode = opts.inlet || 'plug';              // plug | eccentric

  cfd.setLumen(() => 0);
  const zc = Math.round(nz / 2);
  const yc = Math.round(ny / 2);
  /* ascending aorta (vertical in z at x = 16) */
  cfd.addTube(16, yc, 2, 16, yc, 26, 4.5);
  /* arch: sweep over the top toward the descending aorta (x = 34) */
  cfd.addTube(16, yc, 26, 24, yc, 32, 4.5);
  cfd.addTube(24, yc, 32, 34, yc, 26, 4.5);
  /* descending thoracic aorta */
  cfd.addTube(34, yc, 26, 34, yc, 2, 4.2);
  /* three arch branches from the top of the arch */
  cfd.addTube(24, yc, 33, 24, yc, 39, 1.6);
  cfd.addTube(27, yc, 34, 27, yc, 39, 1.4);
  cfd.addTube(30, yc, 33, 30, yc, 39, 1.4);

  /* inlet at the aortic root (z = 2 plane) */
  const inl = [];
  for (let j = yc - 5; j <= yc + 5; j++) for (let i = 12; i <= 20; i++) {
    const c = cfd.idx(i, j, 2);
    if (cfd.phi[c] > 0.5) inl.push({ c, i, j });
  }
  let prof;
  if (mode === 'eccentric') {
    /* skewed valve jet: peak shifted toward the outer curvature (+x), same mean flux */
    const g = inl.map(({ i, j }) => Math.exp(-(Math.pow((i - 19) / 2.2, 2) + Math.pow((j - yc) / 2.6, 2)) / 2) + 0.05);
    const mean = g.reduce((a, b) => a + b, 0) / g.length;
    prof = g.map((v) => 0.45 * v / mean);
  } else {
    prof = inl.map(() => 0.45);                    // symmetric plug
  }
  cfd.addInlet(inl.map((o) => o.c), [0, 0, 1], prof);

  /* outlets: descending aorta (z = 2) and three arch branches (z = 39) */
  const desc = [], bca = [], lcca = [], lsa = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const cd = cfd.idx(i, j, 2);
    if (cfd.phi[cd] > 0.5 && i > 26) desc.push(cd);
    const cb = cfd.idx(i, j, 39);
    if (cfd.phi[cb] > 0.5) {
      if (i <= 25) bca.push(cb); else if (i <= 28) lcca.push(cb); else lsa.push(cb);
    }
  }
  if (desc.length) cfd.addOutlet(desc, [0, 0, -1], { R_p: 6e4, C: 2e-9, R_d: 6e4 });
  if (bca.length) cfd.addOutlet(bca, [0, 0, 1], { R_p: 3e5, C: 1e-9, R_d: 3e5 });
  if (lcca.length) cfd.addOutlet(lcca, [0, 0, 1], { R_p: 6e5, C: 1e-9, R_d: 6e5 });
  if (lsa.length) cfd.addOutlet(lsa, [0, 0, 1], { R_p: 5e5, C: 1e-9, R_d: 5e5 });

  let steps = 0;
  function step(n = 1) { for (let q = 0; q < n; q++) cfd.step(opts.dt ?? 2e-5); steps += n; return steps; }

  /* discrete curl-based helicity: mean |u . curl(u)| over the lumen */
  function helicity() {
    const { u, v, w, phi, idx } = cfd;
    let sum = 0, cnt = 0;
    const h = dx;
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const c = idx(i, j, k);
      if (phi[c] < 0.5) continue;
      const dwdy = (w[idx(i, j + 1, k)] - w[idx(i, j - 1, k)]) / (2 * h);
      const dvdz = (v[idx(i, j, k + 1)] - v[idx(i, j, k - 1)]) / (2 * h);
      const dudz = (u[idx(i, j, k + 1)] - u[idx(i, j, k - 1)]) / (2 * h);
      const dwdx = (w[idx(i + 1, j, k)] - w[idx(i - 1, j, k)]) / (2 * h);
      const dvdx = (v[idx(i + 1, j, k)] - v[idx(i - 1, j, k)]) / (2 * h);
      const dudy = (u[idx(i, j + 1, k)] - u[idx(i, j - 1, k)]) / (2 * h);
      const ox = dwdy - dvdz, oy = dudz - dwdx, oz = dvdx - dudy;
      sum += Math.abs(u[c] * ox + v[c] * oy + w[c] * oz);
      cnt++;
    }
    return cnt ? sum / cnt : 0;
  }

  /* plane-integrated flux restricted to a sub-region of the plane */
  function regionFlux(plane, i0, i1) {
    let Q = 0;
    for (let j = 0; j < ny; j++) for (let i = i0; i <= i1; i++) {
      const c = cfd.idx(i, j, plane);
      if (cfd.phi[c] < 0.5) continue;
      Q += cfd.w[c] * dx * dx;
    }
    return Q;
  }
  function branchFlow() {
    return {
      desc: Math.abs(cfd.planeFlux(2, 4, 2)) * 6e7,
      bca: Math.abs(regionFlux(37, 22, 25)) * 6e7,
      allBranches: Math.abs(cfd.planeFlux(2, 37, 2)) * 6e7,
    };
  }

  return { cfd, nx, ny, nz, dx, mode, step, helicity, branchFlow,
    getDivergenceRMS: () => cfd.getDivergenceRMS(), sorIters: () => cfd.sorIters,
    planeFlux: (a, i, c) => cfd.planeFlux(a, i, c), t: () => cfd.t };
}

export default { createAorticArch };
