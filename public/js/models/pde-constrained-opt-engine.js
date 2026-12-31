/* Human Atlas — PDE-constrained optimisation (educational only).

   Minimises  J(p) = 0.5 * integral (u(x) - u_target)^2 dx + (alpha/2) p^2
   subject to the 1D steady diffusion PDE  -u'' = f(p)  with u(0) = u(1) = 0.
   The state u is solved on N nodes by a tridiagonal solve, the adjoint gives
   the exact gradient and a gradient-descent step updates p.
 */
export const PCO = { N: 41, L: 1.0, alpha: 0.05, lr: 0.2, p0: 0.5, targetAmp: 1.0, iters: 0 };

export function createPDEOptimisation(opts = {}) {
  const P = Object.assign({}, PCO, opts);
  const N = P.N, h = P.L / (N - 1);
  const S0 = { t: 0, p: P.p0, objective: 0, gradient: 0, maxU: 0, residual: 0 };
  let S = Object.assign({}, S0);

  function reset() { S = Object.assign({}, S0); }

  /* Thomas solve for the tridiagonal system */
  function solveTridiag(lower, diag, upper, rhs) {
    const n = rhs.length;
    const cp = new Float64Array(n), dp = Float64Array.from(rhs);
    cp[0] = upper / diag;
    for (let i = 1; i < n; i++) { const m = diag - lower * cp[i - 1]; cp[i] = upper / m; dp[i] = (dp[i] - lower * dp[i - 1]) / m; }
    const x = new Float64Array(n);
    x[n - 1] = dp[n - 1];
    for (let i = n - 2; i >= 0; i--) x[i] = dp[i] - cp[i] * x[i + 1];
    return x;
  }

  /* -u'' = p * shape(x), Dirichlet boundaries */
  function solveState(p) {
    const rhs = new Float64Array(N);
    for (let i = 1; i < N - 1; i++) { const x = i * h; rhs[i] = p * Math.sin(Math.PI * x) * h * h; }
    return solveTridiag(-1, 2, -1, rhs);
  }

  function step(dt = 0.01) {
    S.t += dt;
    const u = solveState(S.p);
    /* objective and target */
    let obj = 0, grad = 0, maxU = 0;
    const du = new Float64Array(N);           // adjoint: -lam'' = -(u - u_target)
    const target = new Float64Array(N);
    for (let i = 0; i < N; i++) { const x = i * h; target[i] = P.targetAmp * Math.sin(Math.PI * x) * 4; }
    for (let i = 1; i < N - 1; i++) {
      obj += 0.5 * Math.pow(u[i] - target[i], 2) * h;
      maxU = Math.max(maxU, u[i]);
    }
    obj += 0.5 * P.alpha * S.p * S.p;
    /* adjoint: solve the same operator with rhs = (u - target) * h^2 */
    const rhsA = new Float64Array(N);
    for (let i = 1; i < N - 1; i++) rhsA[i] = (u[i] - target[i]) * h * h;
    const lam = solveTridiag(-1, 2, -1, rhsA);
    /* gradient: dJ/dp = -integral lam * sin(pi x) dx + alpha p */
    let g = 0;
    for (let i = 1; i < N - 1; i++) g += -lam[i] * Math.sin(Math.PI * i * h) * h;
    g += P.alpha * S.p;
    S.gradient = g;
    S.p = Math.max(-5, Math.min(5, S.p - P.lr * g));
    if (!Number.isFinite(S.p)) S.p = P.p0;
    S.objective = obj; S.maxU = maxU;
    S.residual = Math.sqrt(Math.max(0, 2 * obj));
    return { parameter: S.p, objective: S.objective, gradient: S.gradient, maxState: S.maxU, t: S.t };
  }

  return { P, S, step, reset };
}

export default { PCO, createPDEOptimisation };
