/* Human Atlas — integral equation solvers (educational only).

   Nyström quadrature for 1D Fredholm  u(x) - lambda ∫ K(x,t) u(t) dt = f(x)
   and causal Volterra integral equations, with a degenerate-kernel benchmark.
 */
export const IE = { n: 40, a: 0, b: 1, lambda: 0.5 };

export function createIntegralEquation(opts = {}) {
  const P = Object.assign({}, IE, opts);
  const n = P.n;
  const h = (P.b - P.a) / n;
  const x = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) x[i] = P.a + i * h;

  /* composite trapezoid weights */
  const w = new Float64Array(n + 1).fill(h);
  w[0] = h / 2; w[n] = h / 2;

  function solveFredholm(K, f) {
    const A = Array.from({ length: n + 1 }, () => new Float64Array(n + 1));
    const b = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) {
      b[i] = f(x[i]);
      for (let j = 0; j <= n; j++) A[i][j] = (i === j ? 1 : 0) - P.lambda * K(x[i], x[j]) * w[j];
    }
    return { u: gaussSolve(A, b), x };
  }

  /* causal Volterra equation via marching (trapezoid) */
  function solveVolterra(K, f) {
    const u = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) {
      let s = 0;
      for (let j = 0; j < i; j++) s += K(x[i], x[j]) * u[j] * (j === 0 ? h / 2 : h);
      const Kii = K(x[i], x[i]);
      const denom = 1 - P.lambda * Kii * h / 2;
      u[i] = (f(x[i]) + P.lambda * s) / Math.max(denom, 1e-12);
    }
    return { u, x };
  }

  /* degenerate-kernel benchmark: K(x,t) = x*t -> exact solution available */
  function degenerateBenchmark() {
    const K = (xi, tj) => xi * tj;
    const f = (xi) => 1 + 0.5 * xi * xi * 0.5;
    return solveFredholm(K, f);
  }

  return { P, x, solveFredholm, solveVolterra, degenerateBenchmark };
}

export function gaussSolve(A, b) {
  const n = b.length;
  const M = A.map((r) => Float64Array.from(r)), x = Float64Array.from(b);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    [M[k], M[p]] = [M[p], M[k]]; [x[k], x[p]] = [x[p], x[k]];
    if (Math.abs(M[k][k]) < 1e-14) continue;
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

export default { IE, gaussSolve, createIntegralEquation };
