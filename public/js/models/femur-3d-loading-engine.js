/* Human Atlas — proximal femur 3D voxel loading (educational only).

   Procedural anatomical 3D femur voxel mesh (head, neck, greater/lesser
   trochanter, diaphysis, condyles) under joint-reaction + abductor muscle
   forces; highlights femoral neck tension/compression and calcar stress.
   Units: Pa, N, m.
 */
import { h8Stiffness, solvePCG } from '../biomech-core.js';

export const FEMUR = {
  nx: 10, ny: 10, nz: 18, h: 4e-3,
  E: 17e9, nu: 0.3,
  jointLoad: 2400,        // N (body weight x ~3)
  abductor: 1600,         // N
  abductorAngle: 0.35,    // rad from vertical
};

export function createFemurModel(opts = {}) {
  const P = Object.assign({}, FEMUR, opts);
  const nx = P.nx, ny = P.ny, nz = P.nz;
  const nEl = nx * ny * nz;
  const nNodes = (nx + 1) * (ny + 1) * (nz + 1);
  const nDof = 3 * nNodes;
  const node = (i, j, k) => (k * (ny + 1) + j) * (nx + 1) + i;

  /* voxel mask: head + neck + diaphysis + condyles */
  const mask = new Uint8Array(nEl);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const cx = i - nx / 2, cy = j - ny / 2, cz = k / nz;      // cz 0 = distal, 1 = proximal
    let inside = false;
    if (cz < 0.12) inside = Math.hypot(cx, cy) < nx * 0.42;                 // condyles
    else if (cz < 0.75) inside = Math.hypot(cx, cy) < nx * 0.22;             // diaphysis
    else if (cz < 0.9) inside = Math.hypot(cx * 0.9, cy - 2) < nx * 0.26;     // neck
    else inside = Math.hypot(cx + 2, cy - 2) < nx * 0.32;                    // head
    if (inside) mask[k * ny * nx + j * nx + i] = 1;
  }

  const Ke = h8Stiffness(P.E, P.nu, P.h, P.h, P.h);
  const dofsOf = (i, j, k) => {
    const base = node(i, j, k);
    return [3 * base, 3 * base + 1, 3 * base + 2];
  };

  function apply(x, out) {
    out.fill(0);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (!mask[k * ny * nx + j * nx + i]) continue;
      const d = [...dofsOf(i, j, k), ...dofsOf(i + 1, j, k), ...dofsOf(i + 1, j + 1, k), ...dofsOf(i, j + 1, k),
        ...dofsOf(i, j, k + 1), ...dofsOf(i + 1, j, k + 1), ...dofsOf(i + 1, j + 1, k + 1), ...dofsOf(i, j + 1, k + 1)];
      const ue = d.map((q) => x[q]);
      for (let a = 0; a < 24; a++) {
        let s = 0;
        for (let b = 0; b < 24; b++) s += Ke[a][b] * ue[b];
        out[d[a]] += s;
      }
    }
  }

  function solve() {
    const f = new Float64Array(nDof);
    /* joint reaction at the femoral head (top), abductor at the greater trochanter */
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = ((nz - 1) * ny + j) * nx + i;
      if (mask[c]) { const d = dofsOf(i, j, nz); f[d[1]] -= P.jointLoad / Math.max(1, nx); }
      const ct = (Math.round(nz * 0.86) * ny + j) * nx + i;
      if (mask[ct]) { const d = dofsOf(i, j, Math.round(nz * 0.86)); f[d[0]] += P.abductor * Math.sin(P.abductorAngle) / nx; f[d[1]] += P.abductor * Math.cos(P.abductorAngle) / nx; }
    }
    /* fixed distal condyles */
    const diag = new Float64Array(nDof).fill(1);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = j * nx + i;
      if (mask[c]) { const d = dofsOf(i, j, 0); for (const q of d) { diag[q] += 1e14; f[q] = 0; } }
    }
    const { x } = solvePCG(apply, f, { diag, tol: 1e-7, maxIter: 500 });
    return { u: x };
  }

  return { P, nx, ny, nz, mask, solve, apply, nDof, nEl };
}

export default { FEMUR, createFemurModel };
