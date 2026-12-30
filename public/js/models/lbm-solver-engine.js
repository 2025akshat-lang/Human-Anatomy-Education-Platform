/* Human Atlas — Lattice Boltzmann D2Q9 BGK solver (educational only).

   f_i(x + c_i dt, t + dt) = f_i - (f_i - f_i^eq)/tau,  nu = c_s^2 (tau - 0.5) dt,
   c_s^2 = 1/3, with bounce-back obstacles and Zou–He velocity boundaries.
 */
export const LBM = {
  nx: 60, ny: 30, tau: 0.6, u0: 0.05, steps: 200, omega: 1.0,
};

const CX = [0, 1, 0, -1, 0, 1, -1, -1, 1];
const CY = [0, 0, 1, 0, -1, 1, 1, -1, -1];
const W = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36];

export function createLBM(opts = {}) {
  const P = Object.assign({}, LBM, opts);
  const nx = P.nx, ny = P.ny, n = nx * ny;
  const f = new Float32Array(9 * n), fnew = new Float32Array(9 * n);
  const solid = new Uint8Array(n);
  /* a circular obstacle near the centre */
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    if (Math.hypot(x - nx * 0.3, y - ny / 2) < ny * 0.12) solid[y * nx + x] = 1;
  }
  /* initial equilibrium at rest */
  for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) f[k * n + i] = W[k];

  function equilibrium(k, rho, ux, uy) {
    const cu = 3 * (CX[k] * ux + CY[k] * uy);
    return W[k] * rho * (1 + cu + 0.5 * cu * cu - 1.5 * (ux * ux + uy * uy));
  }

  function step() {
    const nu = (1 / 3) * (P.tau - 0.5);
    /* collide */
    for (let i = 0; i < n; i++) {
      if (solid[i]) continue;
      let rho = 0, ux = 0, uy = 0;
      for (let k = 0; k < 9; k++) { const fk = f[k * n + i]; rho += fk; ux += fk * CX[k]; uy += fk * CY[k]; }
      ux /= rho; uy /= rho;
      for (let k = 0; k < 9; k++) {
        const feq = equilibrium(k, rho, ux, uy);
        fnew[k * n + i] = f[k * n + i] - (f[k * n + i] - feq) / P.tau;
      }
    }
    /* stream with bounce-back on solid cells */
    const out = new Float32Array(9 * n);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const i = y * nx + x;
      if (solid[i]) continue;
      for (let k = 0; k < 9; k++) {
        const xn = x + CX[k], yn = y + CY[k];
        if (xn < 0 || yn < 0 || xn >= nx || yn >= ny) continue;
        const j = yn * nx + xn;
        if (solid[j]) out[(k ^ 1) * n + i] += fnew[k * n + i];   // bounce-back
        else out[k * n + j] += fnew[k * n + i];
      }
    }
    f.set(out);
    /* Zou–He style velocity inlet at x = 0 */
    for (let y = 0; y < ny; y++) {
      const i = y * nx;
      if (solid[i]) continue;
      const rho = 1;
      for (let k = 0; k < 9; k++) f[k * n + i] = equilibrium(k, rho, P.u0, 0);
    }
    return nu;
  }

  function run() {
    for (let s = 0; s < P.steps; s++) step();
    const ux = new Float32Array(n), rho = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (solid[i]) continue;
      let r = 0, u = 0;
      for (let k = 0; k < 9; k++) { const fk = f[k * n + i]; r += fk; u += fk * CX[k]; }
      rho[i] = r; ux[i] = u / Math.max(r, 1e-9);
    }
    return { ux, rho };
  }

  return { P, f, solid, step, run, nu: () => (1 / 3) * (P.tau - 0.5) };
}

export default { LBM, createLBM };
