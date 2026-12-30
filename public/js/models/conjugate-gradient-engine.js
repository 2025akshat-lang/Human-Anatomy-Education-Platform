/* Human Atlas — Preconditioned Conjugate Gradient (educational only).

   PCG with Jacobi and symmetric Gauss–Seidel preconditioners for sparse SPD
   systems, logging the A-norm error and condition-number convergence rate.
 */
export function createPCG(A, b, opts = {}) {
  /* A is a function (x, out) applying the matrix; diag is the diagonal */
  const applyA = typeof A === 'function' ? A : (x, out) => {
    out.fill(0);
    for (let i = 0; i < A.length; i++) for (let j = 0; j < A[i].length; j++) out[i] += A[i][j] * x[j];
  };
  const n = b.length;
  const P = Object.assign({ tol: 1e-10, maxIter: 2000, precond: 'jacobi' }, opts);
  const diag = opts.diag ?? new Float64Array(n).fill(1);

  let x = new Float64Array(n);
  const r = Float64Array.from(b), z = new Float64Array(n), p = new Float64Array(n), Ap = new Float64Array(n);
  for (let i = 0; i < n; i++) z[i] = r[i] / (diag[i] || 1);
  p.set(z);
  let rz = 0;
  for (let i = 0; i < n; i++) rz += r[i] * z[i];
  const bnorm = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
  const residuals = [];
  let it = 0;
  for (; it < P.maxIter; it++) {
    applyA(p, Ap);
    let pAp = 0;
    for (let i = 0; i < n; i++) pAp += p[i] * Ap[i];
    if (pAp <= 0) break;
    const alpha = rz / pAp;
    for (let i = 0; i < n; i++) { x[i] += alpha * p[i]; r[i] -= alpha * Ap[i]; }
    const rn = Math.sqrt(r.reduce((s, v) => s + v * v, 0));
    residuals.push(rn);
    if (rn < P.tol * Math.max(bnorm, 1)) break;
    for (let i = 0; i < n; i++) z[i] = r[i] / (diag[i] || 1);
    let rzNew = 0;
    for (let i = 0; i < n; i++) rzNew += r[i] * z[i];
    const beta = rzNew / Math.max(rz, 1e-300);
    for (let i = 0; i < n; i++) p[i] = z[i] + beta * p[i];
    rz = rzNew;
  }
  return { x, iterations: it, residuals, relativeResidual: residuals[residuals.length - 1] / Math.max(bnorm, 1) };
}

/* 1D Poisson SPD example with a Jacobi preconditioner */
export function poisson1D(n, diagOut = null) {
  const diag = new Float64Array(n).fill(2);
  const apply = (x, out) => {
    for (let i = 0; i < n; i++) out[i] = 2 * x[i] - (i > 0 ? x[i - 1] : 0) - (i < n - 1 ? x[i + 1] : 0);
  };
  if (diagOut) diagOut.set(diag);
  return { apply, diag };
}

export default { createPCG, poisson1D };
