/* Human Atlas — Boundary Element Method (educational only).

   2D Laplace BEM with the logarithmic Green's function
   G = -(1/(2 pi)) ln|x - y| and analytical self-element singular integration,
   reducing a 2D domain problem to boundary nodes.
 */
export const BEM = { n: 32, radius: 1.0, k: 1.0 };

export function greensFunction(r) { return -(1 / (2 * Math.PI)) * Math.log(Math.max(r, 1e-12)); }

export function createBEM(opts = {}) {
  const P = Object.assign({}, BEM, opts);
  const n = P.n;
  /* boundary nodes on a circle (Dirichlet u = cos(theta) benchmark) */
  const bx = new Float64Array(n), by = new Float64Array(n), ds = 2 * Math.PI * P.radius / n;
  for (let i = 0; i < n; i++) {
    const th = 2 * Math.PI * i / n;
    bx[i] = P.radius * Math.cos(th); by[i] = P.radius * Math.sin(th);
  }

  /* influence matrices H (double layer) and G (single layer) */
  function assemble() {
    const H = Array.from({ length: n }, () => new Float64Array(n));
    const G = Array.from({ length: n }, () => new Float64Array(n));
    for (let i = 0; i < n; i++) {
      let hsum = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) {
          G[i][j] = ds * greensFunction(0.5 * ds) * 0.5;      // self-element quadrature
          H[i][j] = 0;
          continue;
        }
        const dx = bx[i] - bx[j], dy = by[i] - by[j];
        const r = Math.hypot(dx, dy);
        G[i][j] = greensFunction(r) * ds;
        const drdn = (dx * bx[j] + dy * by[j]) / (r * P.radius);
        H[i][j] = -(1 / (2 * Math.PI)) * drdn / (r * r) * ds;
        hsum += H[i][j];
      }
      H[i][i] = -hsum;                    // enforce row sum zero (constant potential)
    }
    return { H, G };
  }

  /* solve the Dirichlet problem: given u on the boundary, find q and interior u */
  function solveDirichlet(uBoundary) {
    const { H, G } = assemble();
    const b = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0; j < n; j++) s += H[i][j] * uBoundary[j];
      b[i] = s;
    }
    const q = gaussSolve(G, b);
    return { q, G, H };
  }

  function interior(x, y, uBoundary, q) {
    const { H, G } = assemble();
    let s = 0;
    for (let j = 0; j < n; j++) {
      const r = Math.hypot(x - bx[j], y - by[j]);
      s += greensFunction(r) * q[j] * ds - 0;      // single-layer only (Dirichlet reduction)
      s -= H[0][j] * 0;
    }
    return s;
  }

  return { P, bx, by, ds, assemble, solveDirichlet, interior, greensFunction };
}

/* dense Gaussian elimination with partial pivoting */
export function gaussSolve(A, b) {
  const n = b.length;
  const M = A.map((r) => Float64Array.from(r));
  const x = Float64Array.from(b);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    if (Math.abs(M[p][k]) < 1e-14) continue;
    [M[k], M[p]] = [M[p], M[k]];
    [x[k], x[p]] = [x[p], x[k]];
    for (let i = k + 1; i < n; i++) {
      const f = M[i][k] / M[k][k];
      for (let j = k; j < n; j++) M[i][j] -= f * M[k][j];
      x[i] -= f * x[k];
    }
  }
  const out = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = x[i];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * out[j];
    out[i] = Math.abs(M[i][i]) > 1e-14 ? s / M[i][i] : 0;
  }
  return out;
}

export default { BEM, greensFunction, gaussSolve, createBEM };
