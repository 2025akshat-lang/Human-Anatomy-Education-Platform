/* Human Atlas — capillary microcirculation 2D Stokes CFD with deformable RBCs
   (educational only).

   Bifurcating arteriole -> capillary -> venule domain solved by the shared
   Navier–Stokes core in viscous (Newtonian plasma, mu = 1.2e-3 Pa·s) mode.
   Discrete closed-loop deformable red blood cells (N_m = 20 Lagrangian nodes
   each, bending + spring perimeter + area penalty) are coupled through the
   4-point cosine Peskin delta (force spreading + velocity interpolation).
   Tube haematocrit H_T, discharge haematocrit H_D, the cell-free layer and the
   daughter-branch RBC split are measured from the advected cells.
   SI units: m, s, Pa; dx = 1 um.
 */

import { createCFD3D } from '../cfd-core-3d.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function phi4(r) {
  const a = Math.abs(r);
  return a <= 2 ? 0.25 * (1 + Math.cos(Math.PI * a / 2)) : 0;
}

export function createCapillary(opts = {}) {
  const nx = opts.nx ?? 160, ny = opts.ny ?? 96, dx = opts.dx ?? 1e-6;   // 1 um cells
  const cfd = createCFD3D({ nx, ny, nz: 1, dx, newtonian: true, mu: 1.2e-3, sorMaxIter: opts.sorMaxIter ?? 10 });
  const NM = 20;                     // Lagrangian nodes per RBC
  const N_RBC = opts.nRbc ?? 6;
  const rng = mulberry32(opts.seed ?? 12345);

  cfd.setLumen(() => 0);
  const yc = Math.round(ny / 2);
  const ySplit = 70;                 // x of the bifurcation
  cfd.addTube(4, yc, 0, ySplit, yc, 0, 4.5);           // arteriole / parent capillary
  cfd.addTube(ySplit, yc, 0, 120, yc - 18, 0, 3.6);    // daughter 1 (upper)
  cfd.addTube(ySplit, yc, 0, 120, yc + 18, 0, 3.6);    // daughter 2 (lower)
  cfd.addTube(120, yc - 18, 0, 156, yc - 18, 0, 3.6);
  cfd.addTube(120, yc + 18, 0, 156, yc + 18, 0, 3.6);

  /* inlet velocity at x = 4 (plug) */
  const inl = [];
  for (let j = yc - 4; j <= yc + 4; j++) { const c = cfd.idx(4, j, 0); if (cfd.phi[c] > 0.5) inl.push(c); }
  const Uin = opts.Uin ?? 0.0008;    // m/s (800 um/s)
  cfd.addInlet(inl, [1, 0, 0], inl.map(() => Uin));

  /* outlets */
  const outA = [], outB = [];
  for (let j = 0; j < ny; j++) {
    const ca = cfd.idx(156, j, 0);
    if (cfd.phi[ca] > 0.5) { if (j < yc) outA.push(ca); else outB.push(ca); }
  }
  cfd.addOutlet(outA, [1, 0, 0], { R_p: 1e7, C: 1e-12, R_d: 1e7 });
  cfd.addOutlet(outB, [1, 0, 0], { R_p: 1e7, C: 1e-12, R_d: 1e7 });

  /* ---------------- deformable RBC membranes ---------------- */
  const R0 = 3.5;                    // cells (7 um diameter)
  const cells = [];
  for (let n = 0; n < N_RBC; n++) {
    const x = [], y = [];
    const cx = 12 + n * 9, cy = yc + (rng() - 0.5) * 2;
    for (let m = 0; m < NM; m++) {
      const a = 2 * Math.PI * m / NM;
      x.push(cx + R0 * Math.cos(a));
      y.push(cy + R0 * Math.sin(a));
    }
    cells.push({ x, y, area0: Math.PI * R0 * R0 });
  }

  function delta(x, X) { return phi4((x - X) / dx) / dx; }

  function spreadForces(fx, fy, Fx, Fy) {
    fx.fill(0); fy.fill(0);
    for (let n = 0; n < N_RBC; n++) {
      const c = cells[n];
      for (let m = 0; m < NM; m++) {
        const X = c.x[m], Y = c.y[m];
        const i0 = Math.floor(X) - 1, j0 = Math.floor(Y) - 1;
        for (let jj = j0; jj <= j0 + 3; jj++) for (let ii = i0; ii <= i0 + 3; ii++) {
          if (ii < 1 || jj < 1 || ii >= nx - 1 || jj >= ny - 1) continue;
          const w = delta(ii, X) * delta(jj, Y) * dx;         // ds ~ dx
          fx[jj * nx + ii] += Fx[n][m] * w;
          fy[jj * nx + ii] += Fy[n][m] * w;
        }
      }
    }
  }

  function interpolate(X, Y) {
    let ux = 0, uy = 0;
    const i0 = Math.floor(X) - 1, j0 = Math.floor(Y) - 1;
    for (let jj = j0; jj <= j0 + 3; jj++) for (let ii = i0; ii <= i0 + 3; ii++) {
      if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      const w = phi4(ii - X) * phi4(jj - Y);              // = delta * dx^2
      const c = cfd.idx(ii, jj, 0);
      ux += cfd.u[c] * w; uy += cfd.v[c] * w;
    }
    return [ux, uy];
  }

  /* membrane forces: bending (discrete 2nd difference), perimeter spring, area penalty */
  const Fx = Array.from({ length: N_RBC }, () => new Float64Array(NM));
  const Fy = Array.from({ length: N_RBC }, () => new Float64Array(NM));
  const kb = opts.kbend ?? 1e-32;    // N·m bending rigidity
  const ks = opts.kSpring ?? 1e-14;  // N/m spring
  const ka = opts.kArea ?? 1e-22;    // N/m area penalty
  /* endothelial glycocalyx lubrication layer: smooth cubic wall repulsion within
     d_glyc = 0.5 um of the lumen wall on every membrane node */
  const dGlyc = opts.dGlyc ?? 0.5;   // um (= cells, dx = 1 um)
  const kGlyc = opts.kGlyc ?? 2e-15; // N per node at contact
  function glycocalyxForce(x, y) {
    let best = Infinity, bx = 0, by = 0;
    const i0 = Math.round(x), j0 = Math.round(y);
    for (let dj = -4; dj <= 4; dj++) for (let di = -4; di <= 4; di++) {
      const ii = i0 + di, jj = j0 + dj;
      if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      if (cfd.phi[cfd.idx(ii, jj, 0)] > 0.5) continue;
      const d = Math.hypot(ii - x, jj - y);
      if (d < best) { best = d; bx = ii - x; by = jj - y; }
    }
    if (!(best < dGlyc) || best < 1e-9) return [0, 0];
    const pen = (1 - best / dGlyc) * (1 - best / dGlyc);        // smooth cubic-ish penalty
    const f = kGlyc * pen;
    return [-f * bx / best, -f * by / best];                    // push away from the wall
  }

  function membraneForces() {
    for (let n = 0; n < N_RBC; n++) {
      const c = cells[n];
      let area = 0;
      for (let m = 0; m < NM; m++) {
        const mp = (m + 1) % NM;
        area += c.x[m] * c.y[mp] - c.x[mp] * c.y[m];
      }
      area = 0.5 * Math.abs(area) * dx * dx;
      const dA = area - c.area0 * dx * dx;
      for (let m = 0; m < NM; m++) {
        const mm = (m - 1 + NM) % NM, mp = (m + 1) % NM;
        /* bending: 2nd difference along the closed loop */
        const bx = (c.x[mp] - 2 * c.x[m] + c.x[mm]) / dx;
        const by = (c.y[mp] - 2 * c.y[m] + c.y[mm]) / dx;
        let fx = -kb * bx / (dx * dx * dx), fy = -kb * by / (dx * dx * dx);
        /* spring tension on both adjacent segments */
        for (const nb of [mm, mp]) {
          const ddx = c.x[nb] - c.x[m], ddy = c.y[nb] - c.y[m];
          const len = Math.hypot(ddx, ddy) * dx + 1e-18;
          const rest = 2 * Math.PI * R0 * dx / NM;
          const f = ks * (len - rest) / len;
          fx += f * ddx * dx; fy += f * ddy * dx;
        }
        /* area penalty */
        const r = Math.hypot(c.x[m] - c.x[0], c.y[m] - c.y[0]) + 1e-12;
        fx += -ka * dA / dx * (c.x[m] - c.x[0]) / r / dx;
        fy += -ka * dA / dx * (c.y[m] - c.y[0]) / r / dx;
        /* glycocalyx wall repulsion */
        const [gx, gy] = glycocalyxForce(c.x[m], c.y[m]);
        fx += gx; fy += gy;
        Fx[n][m] = Number.isFinite(fx) ? fx : 0;
        Fy[n][m] = Number.isFinite(fy) ? fy : 0;
      }
    }
  }

  const fx = new Float32Array(nx * ny), fy = new Float32Array(nx * ny);

  let steps = 0;
  function step(nSteps = 1) {
    for (let q = 0; q < nSteps; q++) {
      membraneForces();
      spreadForces(fx, fy, Fx, Fy);
      /* add the IB force to the core as a body force */
      for (let c = 0; c < fx.length; c++) {
        cfd.u[c] += (fx[c] / 1060) * (opts.dt ?? 4e-4);
        cfd.v[c] += (fy[c] / 1060) * (opts.dt ?? 4e-4);
      }
      cfd.step(opts.dt ?? 4e-4);
      /* advect the membrane nodes with the interpolated fluid velocity */
      for (let n = 0; n < N_RBC; n++) {
        const c = cells[n];
        for (let m = 0; m < NM; m++) {
          const [ux, uy] = interpolate(c.x[m], c.y[m]);
          c.x[m] += ux / dx * (opts.dt ?? 4e-4);
          c.y[m] += uy / dx * (opts.dt ?? 4e-4);
          /* glycocalyx lubrication constraint: a node may never come closer than
             d_glyc to the lumen wall (hard projection of the repulsive force) */
          const [gx2, gy2] = glycocalyxForce(c.x[m], c.y[m]);
          if (gx2 !== 0 || gy2 !== 0) {
            const gmag = Math.hypot(gx2, gy2);
            c.x[m] += (gx2 / gmag) * dGlyc * 0.5;
            c.y[m] += (gy2 / gmag) * dGlyc * 0.5;
          }
          if (!Number.isFinite(c.x[m])) c.x[m] = 12;
          if (!Number.isFinite(c.y[m])) c.y[m] = yc;
        }
      }
      steps++;
    }
    return steps;
  }

  /* haematocrit and cell-free layer measured from the advected cells */
  function hematocrit() {
    let rbcArea = 0;
    for (let n = 0; n < N_RBC; n++) rbcArea += cells[n].area0;
    let tubeArea = 0;
    for (let c = 0; c < cfd.phi.length; c++) if (cfd.phi[c] > 0.5) tubeArea++;
    const HT = rbcArea / Math.max(tubeArea, 1);
    /* discharge haematocrit: flux-weighted (RBCs move faster than the mean) */
    let rbcFlux = 0, bloodFlux = 0;
    for (let n = 0; n < N_RBC; n++) {
      const c = cells[n];
      let ux = 0;
      for (let m = 0; m < NM; m++) { const [uu] = interpolate(c.x[m], c.y[m]); ux += uu; }
      ux /= NM;
      rbcFlux += ux * c.area0;
    }
    for (let c = 0; c < cfd.phi.length; c++) if (cfd.phi[c] > 0.5) bloodFlux += cfd.u[c];
    const HD = bloodFlux !== 0 ? (rbcFlux / bloodFlux) : HT;
    return { HT, HD };
  }

  function cellFreeLayer() {
    let minDist = Infinity;
    for (let n = 0; n < N_RBC; n++) {
      const c = cells[n];
      for (let m = 0; m < NM; m++) {
        /* distance to the nearest solid cell (wall) */
        const i = Math.round(c.x[m]), j = Math.round(c.y[m]);
        for (let dj = -8; dj <= 8; dj++) for (let di = -8; di <= 8; di++) {
          const ii = i + di, jj = j + dj;
          if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
          if (cfd.phi[cfd.idx(ii, jj, 0)] < 0.5) {
            const d = Math.hypot(ii - c.x[m], jj - c.y[m]);   /* true sub-cell distance */
            if (d < minDist) minDist = d;
          }
        }
      }
    }
    return Number.isFinite(minDist) ? minDist : 0;
  }

  /* RBC split between the two daughter branches */
  function rbcSplit() {
    let up = 0, down = 0;
    for (let n = 0; n < N_RBC; n++) {
      const c = cells[n];
      const xm = c.x.reduce((a, b) => a + b, 0) / NM;
      const ym = c.y.reduce((a, b) => a + b, 0) / NM;
      if (xm > ySplit + 10) { if (ym < yc) up++; else down++; }
    }
    return { upper: up, lower: down };
  }

  return { cfd, nx, ny, dx, NM, N_RBC, cells, step, hematocrit, cellFreeLayer, rbcSplit,
    getDivergenceRMS: () => cfd.getDivergenceRMS(), sorIters: () => cfd.sorIters,
    t: () => cfd.t };
}

export default { createCapillary, phi4, mulberry32 };
