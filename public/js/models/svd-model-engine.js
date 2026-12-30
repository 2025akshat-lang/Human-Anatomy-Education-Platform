/* Human Atlas — thin SVD via one-sided Jacobi (educational only).

   A = U Sigma V^T by one-sided Jacobi orthogonalisation; exposes the singular
   spectrum, Eckart–Young low-rank truncation error and the Moore–Penrose
   pseudoinverse.
 */
export function svd(Ain, tol = 1e-12) {
  const m = Ain.length, n = Ain[0].length;
  const A = Ain.map((r) => Float64Array.from(r));
  const V = Array.from({ length: n }, (_, j) => { const r = new Float64Array(n); r[j] = 1; return r; });
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      let app = 0, aqq = 0, apq = 0;
      for (let i = 0; i < m; i++) { app += A[i][p] * A[i][p]; aqq += A[i][q] * A[i][q]; apq += A[i][p] * A[i][q]; }
      off += apq * apq;
      if (Math.abs(apq) < tol) continue;
      const tau = (aqq - app) / (2 * apq);
      const t = Math.sign(tau || 1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
      const c = 1 / Math.sqrt(1 + t * t), s = t * c;
      for (let i = 0; i < m; i++) {
        const aip = A[i][p], aiq = A[i][q];
        A[i][p] = c * aip - s * aiq; A[i][q] = s * aip + c * aiq;
      }
      for (let i = 0; i < n; i++) {
        const vip = V[i][p], viq = V[i][q];
        V[i][p] = c * vip - s * viq; V[i][q] = s * vip + c * viq;
      }
    }
    if (off < tol * tol) break;
  }
  const sigma = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    let s = 0;
    for (let i = 0; i < m; i++) s += A[i][j] * A[i][j];
    sigma[j] = Math.sqrt(s);
  }
  const U = Array.from({ length: m }, () => new Float64Array(n));
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) U[i][j] = sigma[j] > 1e-14 ? A[i][j] / sigma[j] : 0;
  return { U, S: sigma, V };
}

/* Eckart–Young best rank-k approximation error (Frobenius) */
export function truncationError(S, k) {
  let tail = 0;
  for (let i = k; i < S.length; i++) tail += S[i] * S[i];
  return Math.sqrt(tail);
}

/* Moore–Penrose pseudoinverse via the SVD */
export function pseudoInverse({ U, S, V }) {
  const n = S.length, m = U.length;
  const out = Array.from({ length: n }, () => new Float64Array(m));
  for (let j = 0; j < n; j++) {
    if (S[j] < 1e-12) continue;
    for (let i = 0; i < m; i++) out[j][i] = V[i][j] / S[j];
  }
  return out;
}

export default { svd, truncationError, pseudoInverse };
