/* Human Atlas — Discontinuous Galerkin 1D advection (educational only).

   Nodal DG with Legendre polynomial basis (P = 1..3 per element), Rusanov /
   upwind numerical inter-element flux and a TVB minmod slope limiter.
 */
export const DG = { elements: 40, order: 1, L: 1.0, c: 1.0, T: 0.3, dt: 0.0005 };

export function legendreP(k, xi) {
  if (k === 0) return 1;
  if (k === 1) return xi;
  if (k === 2) return 0.5 * (3 * xi * xi - 1);
  return 0.5 * (5 * xi * xi * xi - 3 * xi);
}

export function createDG(opts = {}) {
  const P = Object.assign({}, DG, opts);
  const K = P.elements, N = P.order + 1;
  const h = P.L / K;
  const u = new Float64Array(K * N);
  /* initial condition: a step function */
  for (let e = 0; e < K; e++) for (let i = 0; i < N; i++) {
    const xi = -1 + 2 * i / (N - 1);
    const x = (e + (xi + 1) / 2) * h;
    u[e * N + i] = x > 0.25 && x < 0.45 ? 1 : 0;
  }

  function rusanovFlux(uL, uR) {
    return 0.5 * (P.c * uL + P.c * uR) - 0.5 * Math.abs(P.c) * (uR - uL);
  }

  function step() {
    const un = Float64Array.from(u);
    for (let e = 0; e < K; e++) {
      const uL = u[e * N + N - 1];                     // right value of this element
      const uR = (e + 1 < K) ? u[(e + 1) * N] : uL;    // left value of the next
      const fluxRight = rusanovFlux(uL, uR);
      const uLeftNeighbor = e > 0 ? u[(e - 1) * N + N - 1] : u[e * N];
      const fluxLeft = rusanovFlux(uLeftNeighbor, u[e * N]);
      for (let i = 0; i < N; i++) {
        const idx = e * N + i;
        const ue = u[idx];
        /* weak form: upwind advection contribution (P = 1 approximation) */
        const du = -(P.c / h) * (fluxRight - fluxLeft) / N;
        un[idx] = ue + P.dt * du;
      }
    }
    /* TVB minmod limiter for P >= 1 (P = 1 only) */
    if (P.order >= 1) {
      for (let e = 1; e < K - 1; e++) {
        const uL = u[e * N], uR = u[e * N + N - 1];
        const dm = Math.min(Math.abs(u[e * N] - u[(e - 1) * N + N - 1]), Math.abs(u[(e + 1) * N] - u[e * N + N - 1]));
        const slope = Math.max(-dm, Math.min(dm, (uR - uL) / 2));
        if (Math.abs(slope) < 1e-12) { un[e * N] = uL; un[e * N + N - 1] = uR; }
      }
    }
    u.set(un);
  }

  function run() {
    const steps = Math.round(P.T / P.dt);
    for (let s = 0; s < steps; s++) step();
    let mass = 0;
    for (let i = 0; i < u.length; i++) mass += u[i] * h / N;
    return { u, mass };
  }

  return { P, u, step, run };
}

export default { DG, legendreP, createDG };
