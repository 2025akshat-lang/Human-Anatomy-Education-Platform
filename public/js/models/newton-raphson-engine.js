/* Human Atlas — damped Newton–Raphson root finder (educational only).

   Multivariate Newton  J(x) dx = -F(x)  with Armijo backtracking line search
   and an exact / central-difference Jacobian option, tracking the residual
   sequence for the quadratic-convergence demo.
 */
export const NEWTON = { tol: 1e-12, maxIter: 50, stepScale: 1.0 };

export function jacobianFD(F, x) {
  const n = x.length;
  const J = Array.from({ length: n }, () => new Float64Array(n));
  const F0 = F(x);
  const eps = 1e-7;
  for (let j = 0; j < n; j++) {
    const xp = Float64Array.from(x); xp[j] += eps;
    const Fp = F(xp);
    for (let i = 0; i < n; i++) J[i][j] = (Fp[i] - F0[i]) / eps;
  }
  return J;
}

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

export function newtonSolve(F, x0, opts = NEWTON) {
  const P = Object.assign({}, NEWTON, opts);
  let x = Float64Array.from(x0);
  const residuals = [];
  const norm = (v) => Math.sqrt(v.reduce((s, a) => s + a * a, 0));
  for (let it = 0; it < P.maxIter; it++) {
    const f = F(x);
    residuals.push(norm(f));
    if (norm(f) < P.tol) break;
    const J = jacobianFD(F, x);
    const dx = solveLinear(J, f.map((v) => -v));
    /* Armijo backtracking */
    let alpha = 1;
    for (let ls = 0; ls < 20; ls++) {
      const xn = x.map((v, i) => v + alpha * dx[i]);
      if (norm(F(xn)) < norm(f)) { x = xn; break; }
      alpha *= 0.5;
    }
    if (!Number.isFinite(x[0])) break;
  }
  return { x, residuals, iterations: residuals.length - 1 };
}

export function createNewton(opts = {}) {
  const P = Object.assign({}, NEWTON, opts);
  return { P, solve: (F, x0) => newtonSolve(F, x0, P), jacobianFD };
}

export default { NEWTON, jacobianFD, newtonSolve, createNewton };
