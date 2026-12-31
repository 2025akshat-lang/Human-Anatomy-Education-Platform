/* Human Atlas — Schwarz domain decomposition (educational only).

   Solves the 1D boundary-value problem  -u'' = f  on [0, 1] by the Schwarz
   alternating method over two overlapping subdomains [0, 0.6] and [0.4, 1]:
   each subdomain solve passes its interior boundary value to the other one,
   converging to the global solution.  Units: m.
 */
export const SCHWARZ = { N: 21, L: 1.0, overlap: 0.2, omega: 1.0, maxIter: 200 };

export function createSchwarzDecomposition(opts = {}) {
  const P = Object.assign({}, SCHWARZ, opts);
  const N = P.N, h = P.L / (N - 1);
  const S0 = { t: 0, uLeft: 0, uRight: 0, interfaceLeft: 0, interfaceRight: 0, residual: 1, iter: 0 };
  let S = Object.assign({}, S0);
  let uL = new Float64Array(N), uR = new Float64Array(N);
  const i1 = Math.round((0.5 + P.overlap / 2) * (N - 1));      // left subdomain end (inside the overlap)
  const i2 = Math.round((0.5 - P.overlap / 2) * (N - 1));      // right subdomain start (inside the overlap)

  function reset() { S = Object.assign({}, S0); uL = new Float64Array(N); uR = new Float64Array(N); }

  function solveDirichlet(u, from, to, leftValue, rightValue) {
    /* tridiagonal -u'' = 1 with the given Dirichlet values */
    const n = to - from + 1;
    const cp = new Float64Array(n), dp = new Float64Array(n);
    for (let k = 0; k < n; k++) {
      const rhs = k === 0 ? leftValue : k === n - 1 ? rightValue : h * h;
      if (k === 0) { cp[0] = 0; dp[0] = leftValue; continue; }
      const m = 2 - (-1) * cp[k - 1];
      cp[k] = k === n - 1 ? 0 : -1 / m;
      dp[k] = (rhs - (-1) * dp[k - 1]) / m;
    }
    const x = new Float64Array(n);
    x[n - 1] = dp[n - 1];
    for (let k = n - 2; k >= 0; k--) x[k] = dp[k] - cp[k] * x[k + 1];
    for (let k = 0; k < n; k++) u[from + k] = x[k];
  }

  function step(dt = 0.01) {
    S.t += dt;
    /* left subdomain [0, i1] with the right interface value from the previous sweep */
    solveDirichlet(uL, 0, i1, 0, uR[i1] || 0);
    /* right subdomain [i2, N-1] using the new left interface value */
    solveDirichlet(uR, i2, N - 1, uL[i2], 0);
    S.iter++;
    S.interfaceLeft = uL[i2]; S.interfaceRight = uR[i1];
    S.uLeft = uL[i2]; S.uRight = uR[i1];
    /* interface mismatch residual */
    S.residual = Math.abs(uL[i2] - uR[i2]) + Math.abs(uL[i1] - uR[i1]);
    if (!Number.isFinite(S.residual)) S.residual = 1;
    return { interfaceLeft: S.interfaceLeft, interfaceRight: S.interfaceRight,
      interfaceMismatch: S.residual, iteration: S.iter, t: S.t };
  }

  return { P, S, step, reset };
}

export default { SCHWARZ, createSchwarzDecomposition };
