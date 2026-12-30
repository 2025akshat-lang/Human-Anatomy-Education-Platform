/* Human Atlas — high-order nodal DG wave propagation (educational only).

   1D nodal Discontinuous Galerkin solver with a P = 3 Legendre basis on
   Gauss–Lobatto nodes, upwind numerical flux and SSP-RK3 time integration for
   pulse / tracer wave propagation.
 */
export const HDG = { elements: 32, order: 3, L: 1.0, c: 1.0, dt: 1e-4, T: 0.2 };

export function gllNodes(p) {
  if (p === 1) return [-1, 1];
  if (p === 2) return [-1, 0, 1];
  return [-1, -Math.sqrt(1 / 5), Math.sqrt(1 / 5), 1];
}
export function legendre(k, x) {
  if (k === 0) return 1;
  if (k === 1) return x;
  if (k === 2) return 0.5 * (3 * x * x - 1);
  return 0.5 * (5 * x * x * x - 3 * x);
}

export function createHighOrderDG(opts = {}) {
  const P = Object.assign({}, HDG, opts);
  const K = P.elements, N = P.order + 1;
  const h = P.L / K;
  const nodes = gllNodes(P.order);
  const u = new Float64Array(K * N);
  for (let e = 0; e < K; e++) for (let i = 0; i < N; i++) {
    const x = (e + (nodes[i] + 1) / 2) * h;
    u[e * N + i] = Math.exp(-Math.pow((x - 0.3) / 0.05, 2));
  }
  const S = { t: 0, mass: 0, peak: 1 };

  /* derivative matrix on the GLL nodes (Legendre Vandermonde) */
  const V = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => legendre(j, nodes[i])));
  function matInverse(M) {
    const n = M.length;
    const A = M.map((r) => r.slice()), I = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
      [A[i], A[p]] = [A[p], A[i]]; [I[i], I[p]] = [I[p], I[i]];
      const d = A[i][i] || 1e-12;
      for (let j = 0; j < n; j++) { A[i][j] /= d; I[i][j] /= d; }
      for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i]; for (let j = 0; j < n; j++) { A[k][j] -= f * A[i][j]; I[k][j] -= f * I[i][j]; } }
    }
    return I;
  }
  const Vinv = matInverse(V);
  /* derivative of the basis at the nodes */
  const Vd = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => (j === 0 ? 0 : j * legendre(j - 1, nodes[i]))));
  const D = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => {
    let s = 0;
    for (let k = 0; k < N; k++) s += Vd[i][k] * Vinv[k][j];
    return s;
  }));

  function rhs(uu) {
    const out = new Float64Array(K * N);
    for (let e = 0; e < K; e++) {
      const uL = uu[e * N], uR = uu[e * N + N - 1];
      const upL = e > 0 ? uu[(e - 1) * N + N - 1] : uL;
      const upR = e < K - 1 ? uu[(e + 1) * N] : uR;
      const fluxL = P.c * upL, fluxR = P.c * uR;
      for (let i = 0; i < N; i++) {
        let du = 0;
        for (let j = 0; j < N; j++) du += D[i][j] * uu[e * N + j];
        out[e * N + i] = -P.c * du * (2 / h) - (i === 0 ? fluxL - P.c * uL : 0) * (2 / h) * 0.5 + (i === N - 1 ? fluxR - P.c * uR : 0) * (2 / h) * 0.5;
      }
    }
    return out;
  }

  /* SSP-RK3 */
  function step(dt = P.dt) {
    S.t += dt;
    const k1 = rhs(u);
    const u1 = u.map((v, i) => v + dt * k1[i]);
    const k2 = rhs(u1);
    const u2 = u.map((v, i) => 0.75 * v + 0.25 * (u1[i] + dt * k2[i]));
    const k3 = rhs(u2);
    for (let i = 0; i < u.length; i++) { const v = (1 / 3) * u[i] + (2 / 3) * (u2[i] + dt * k3[i]); u[i] = Number.isFinite(v) ? v : 0; }
    let mass = 0, peak = 0;
    for (let i = 0; i < u.length; i++) { mass += u[i] * h / N; peak = Math.max(peak, u[i]); }
    S.mass = mass; S.peak = peak;
    return { mass: S.mass, peak: S.peak, t: S.t };
  }

  return { P, u, S, step, D };
}

export default { HDG, gllNodes, legendre, createHighOrderDG };
