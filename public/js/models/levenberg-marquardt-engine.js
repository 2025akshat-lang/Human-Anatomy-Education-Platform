/* Human Atlas — Levenberg–Marquardt curve fitting (educational only).

   Damped nonlinear least squares
       (J^T J + lambda diag(J^T J)) dp = -J^T r
   with adaptive trust-region damping and parameter covariance / standard
   error estimates.
 */
export const LM = { lambda0: 1e-3, lambdaMax: 1e8, maxIter: 100, tol: 1e-12 };

function solveLinear(A, b) {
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

export function lmFit(model, tData, yData, p0, opts = LM) {
  const P = Object.assign({}, LM, opts);
  const nP = p0.length, nD = tData.length;
  let p = Float64Array.from(p0);
  let lambda = P.lambda0;

  const resid = (pp) => { const r = new Float64Array(nD); for (let i = 0; i < nD; i++) r[i] = yData[i] - model(tData[i], pp); return r; };
  const cost = (r) => { let s = 0; for (let i = 0; i < nD; i++) s += r[i] * r[i]; return s; };

  for (let it = 0; it < P.maxIter; it++) {
    const r = resid(p);
    const J = Array.from({ length: nD }, () => new Float64Array(nP));
    const eps = 1e-7;
    for (let j = 0; j < nP; j++) {
      const pp = Float64Array.from(p); pp[j] += eps;
      const rp = resid(pp);
      for (let i = 0; i < nD; i++) J[i][j] = (rp[i] - r[i]) / eps;
    }
    const JtJ = Array.from({ length: nP }, () => new Float64Array(nP));
    const Jtr = new Float64Array(nP);
    for (let a = 0; a < nP; a++) {
      for (let b = 0; b < nP; b++) { let s = 0; for (let i = 0; i < nD; i++) s += J[i][a] * J[i][b]; JtJ[a][b] = s; }
      let s = 0; for (let i = 0; i < nD; i++) s += J[i][a] * r[i]; Jtr[a] = s;
    }
    const A = JtJ.map((row, a) => row.map((v, b) => (a === b ? v * (1 + lambda) + 1e-12 : v)));
    const dp = solveLinear(A, Jtr.map((v) => v));
    const pNew = p.map((v, i) => v + dp[i]);
    if (cost(resid(pNew)) < cost(r)) { p = pNew; lambda = Math.max(1e-12, lambda / 3); }
    else lambda = Math.min(P.lambdaMax, lambda * 5);
    if (lambda >= P.lambdaMax) break;
  }
  /* covariance ≈ sigma^2 (J^T J)^-1 via the final Jacobian */
  const r = resid(p);
  const dof = Math.max(1, nD - nP);
  const s2 = cost(r) / dof;
  const J = Array.from({ length: nD }, () => new Float64Array(nP));
  for (let j = 0; j < nP; j++) {
    const pp = Float64Array.from(p); pp[j] += 1e-7;
    const rp = resid(pp);
    for (let i = 0; i < nD; i++) J[i][j] = (rp[i] - r[i]) / 1e-7;
  }
  const JtJ = Array.from({ length: nP }, () => new Float64Array(nP));
  for (let a = 0; a < nP; a++) for (let b = 0; b < nP; b++) { let s = 0; for (let i = 0; i < nD; i++) s += J[i][a] * J[i][b]; JtJ[a][b] = s; }
  const se = new Float64Array(nP);
  for (let j = 0; j < nP; j++) {
    const e = new Float64Array(nP); e[j] = 1;
    const col = solveLinear(JtJ, e);
    se[j] = Math.sqrt(Math.max(0, s2 * col[j]));
  }
  return { p, cost: cost(r), se, lambda };
}

export default { LM, lmFit };
