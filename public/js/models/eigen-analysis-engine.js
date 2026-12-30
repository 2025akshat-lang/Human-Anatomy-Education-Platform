/* Human Atlas — eigenvalue analysis (educational only).

   Symmetric Jacobi rotation eigensolver plus shifted inverse power iteration:
   eigenvalues, orthonormal eigenvectors, spectral radius and condition number
   kappa = |lambda_max| / |lambda_min|.
 */
export function jacobiEigen(Ain, tol = 1e-12, maxSweeps = 100) {
  const n = Ain.length;
  const A = Ain.map((r) => Float64Array.from(r));
  const V = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n); r[i] = 1; return r; });
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
    if (Math.sqrt(off) < tol) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-14) continue;
      const theta = (A[q][q] - A[p][p]) / (2 * A[p][q]);
      const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) {
        const akp = A[k][p], akq = A[k][q];
        A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq;
      }
      for (let k = 0; k < n; k++) {
        const apk = A[p][k], aqk = A[q][k];
        A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk;
      }
      for (let k = 0; k < n; k++) {
        const vkp = V[k][p], vkq = V[k][q];
        V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq;
      }
    }
  }
  const values = Array.from({ length: n }, (_, i) => A[i][i]);
  return { values, vectors: V };
}

export function conditionNumber(values) {
  const mx = Math.max(...values.map(Math.abs));
  const mn = Math.min(...values.map(Math.abs));
  return mn > 1e-14 ? mx / mn : Infinity;
}

export default { jacobiEigen, conditionNumber };
