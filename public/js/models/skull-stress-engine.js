/* Human Atlas — skull sandwich shell stress (educational only).

   Three-layer sandwich shell (outer table -> compliant diploë core -> inner
   table) FE-style stress model via biomech-core.js, comparing blunt
   distributed vs focal load bending moments and tensile stress at the inner
   vs outer tables.  Units: Pa, N, m.
 */
import { q4Stiffness, solvePCG } from '../biomech-core.js';

export const SKULL = {
  tableThickness: 2e-3, diploeThickness: 4e-3,
  E_table: 14e9, E_diploe: 0.8e9, nu: 0.25,
  load: 3000,               // N
  focalRadius: 0.01,        // m contact radius (focal) vs 0.05 (distributed)
  nx: 24, ny: 3,
  hx: 5e-3,
};

export function createSkullShell(opts = {}) {
  const P = Object.assign({}, SKULL, opts);
  const nx = P.nx, ny = P.ny;
  const nDof = 2 * (nx + 1) * (ny + 1);
  const node = (i, j) => j * (nx + 1) + i;
  const hy = [P.tableThickness, P.diploeThickness, P.tableThickness][Math.min(ny - 1, 2)];

  const Ke = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const E = j === 1 ? P.E_diploe : P.E_table;
    Ke.push(q4Stiffness(E, P.nu, P.hx, P.hx, true));
  }

  function apply(x, out) {
    out.fill(0);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const e = j * nx + i;
      const d = [2 * node(i, j), 2 * node(i, j) + 1, 2 * node(i + 1, j), 2 * node(i + 1, j) + 1,
        2 * node(i + 1, j + 1), 2 * node(i + 1, j + 1) + 1, 2 * node(i, j + 1), 2 * node(i, j + 1) + 1];
      const ue = d.map((q) => x[q]);
      for (let a = 0; a < 8; a++) { let s = 0; for (let b = 0; b < 8; b++) s += Ke[e][a][b] * ue[b]; out[d[a]] += s; }
    }
  }

  function solve(focal = true) {
    const f = new Float64Array(nDof);
    const r = focal ? P.focalRadius : P.focalRadius * 5;
    const sigmaW = r;
    for (let i = 0; i <= nx; i++) {
      const x = i * P.hx;
      const w = Math.exp(-Math.pow((x - nx * P.hx / 2) / sigmaW, 2));
      f[2 * node(i, ny) + 1] = -P.load * w / nx;
    }
    const diag = new Float64Array(nDof).fill(1);
    for (let i = 0; i <= nx; i++) { const d = 2 * node(i, 0); diag[d] += 1e14; diag[d + 1] += 1e14; f[d] = 0; f[d + 1] = 0; }
    const { x } = solvePCG(apply, f, { diag, tol: 1e-8, maxIter: 2000 });
    /* outer-table (top layer) and inner-table (bottom layer) tensile stress proxy */
    let topStress = 0, botStress = 0;
    for (let i = 0; i < nx; i++) {
      topStress = Math.max(topStress, Math.abs(x[2 * node(i, ny) + 1]) / P.tableThickness);
      botStress = Math.max(botStress, Math.abs(x[2 * node(i, 0) + 1]) / P.tableThickness);
    }
    return { u: x, outerTensile: topStress, innerTensile: botStress };
  }

  return { P, solve, apply, nDof };
}

export default { SKULL, createSkullShell };
