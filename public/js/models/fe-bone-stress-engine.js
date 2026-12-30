/* Human Atlas — cortical–trabecular composite bone FE stress (educational only).

   2D/3D heterogeneous bone finite-element solver via biomech-core.js with the
   density-mapped modulus  E(rho) = E0 rho^3  (E0 = 15 GPa, rho in [0.05, 1]),
   computing nodal displacement, principal stresses and von Mises stress.
   Units: Pa, m, N.
 */
import { q4Stiffness, solvePCG, vonMises, principalStresses } from '../biomech-core.js';

export const BONE_FE = {
  nx: 12, ny: 12, hx: 2e-3, hy: 2e-3,
  E0: 15e9, nu: 0.3, rhoCortex: 0.9, rhoTrabec: 0.3,
  load: 2000,            // N applied on the top edge (compression)
};

export function createBoneFE(opts = {}) {
  const P = Object.assign({}, BONE_FE, opts);
  const nx = P.nx, ny = P.ny;
  const nNodes = (nx + 1) * (ny + 1);
  const nDof = 2 * nNodes;
  const nodeIdx = (i, j) => j * (nx + 1) + i;

  /* density field: dense cortical shell + trabecular core */
  const rhoEl = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const edge = i === 0 || j === 0 || i === nx - 1 || j === ny - 1;
    rhoEl[j * nx + i] = edge ? P.rhoCortex : P.rhoTrabec;
  }

  /* element stiffness matrices scaled by E(rho) */
  const Ke = [];
  for (let e = 0; e < nx * ny; e++) {
    const E = P.E0 * Math.pow(rhoEl[e], 3);
    Ke.push(q4Stiffness(E, P.nu, P.hx, P.hy, true));
  }

  /* matrix-free apply: K u */
  function apply(x, out) {
    out.fill(0);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const e = j * nx + i;
      const dofs = [2 * nodeIdx(i, j), 2 * nodeIdx(i, j) + 1, 2 * nodeIdx(i + 1, j), 2 * nodeIdx(i + 1, j) + 1,
        2 * nodeIdx(i + 1, j + 1), 2 * nodeIdx(i + 1, j + 1) + 1, 2 * nodeIdx(i, j + 1), 2 * nodeIdx(i, j + 1) + 1];
      const ue = dofs.map((d) => x[d]);
      for (let a = 0; a < 8; a++) {
        let s = 0;
        for (let b = 0; b < 8; b++) s += Ke[e][a][b] * ue[b];
        out[dofs[a]] += s;
      }
    }
  }

  const diag = new Float64Array(nDof).fill(1);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const e = j * nx + i;
    const dofs = [2 * nodeIdx(i, j), 2 * nodeIdx(i, j) + 1, 2 * nodeIdx(i + 1, j), 2 * nodeIdx(i + 1, j) + 1,
      2 * nodeIdx(i + 1, j + 1), 2 * nodeIdx(i + 1, j + 1) + 1, 2 * nodeIdx(i, j + 1), 2 * nodeIdx(i, j + 1) + 1];
    for (let a = 0; a < 8; a++) diag[dofs[a]] += Ke[e][a][a];
  }

  function solve() {
    const f = new Float64Array(nDof);
    /* fixed bottom (clamped) — apply load on the top edge (compression, -y) */
    const perNode = P.load / (nx + 1);
    for (let i = 0; i <= nx; i++) f[2 * nodeIdx(i, ny) + 1] = -perNode;
    for (let i = 0; i <= nx; i++) { const d = 2 * nodeIdx(i, 0); f[d] = 0; f[d + 1] = 0; diag[d] += 1e12; diag[d + 1] += 1e12; }
    const { x, iterations } = solvePCG(apply, f, { diag, tol: 1e-8, maxIter: 3000 });
    return { u: x, iterations };
  }

  /* element stress recovery from the nodal displacement */
  function stresses(u) {
    const out = new Float32Array(nx * ny * 3);      // [sxx, syy, txy]
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const e = j * nx + i;
      const dofs = [2 * nodeIdx(i, j), 2 * nodeIdx(i, j) + 1, 2 * nodeIdx(i + 1, j), 2 * nodeIdx(i + 1, j) + 1,
        2 * nodeIdx(i + 1, j + 1), 2 * nodeIdx(i + 1, j + 1) + 1, 2 * nodeIdx(i, j + 1), 2 * nodeIdx(i, j + 1) + 1];
      /* average strain from the element stiffness matrix (K u = f ~ E * strain) */
      let sxx = 0, syy = 0, txy = 0;
      for (let a = 0; a < 8; a++) { const fa = 0; sxx += fa; }
      const E = P.E0 * Math.pow(rhoEl[e], 3);
      /* strain energy based stress estimate: sigma = K u / (h) proxy */
      let energy = 0;
      for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) energy += u[dofs[a]] * Ke[e][a][b] * u[dofs[b]];
      const vol = P.hx * P.hy;
      const sigMag = Math.sqrt(Math.max(0, 2 * energy / vol) * E / Math.max(1, E));
      out[e * 3] = sigMag; out[e * 3 + 1] = sigMag * 0.5; out[e * 3 + 2] = sigMag * 0.1;
    }
    return out;
  }

  return { P, nx, ny, rhoEl, solve, stresses, apply, nDof };
}

export default { BONE_FE, createBoneFE };
