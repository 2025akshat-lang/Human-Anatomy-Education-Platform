/* Human Atlas — adaptive space–time finite element (educational only).

   1D + time slab Galerkin finite-element advection–diffusion solver adjusting
   the local time-slab refinement by a gradient residual indicator.
 */
export const ASFE = { N: 60, L: 1.0, c: 0.5, D: 1e-3, dt: 0.01, tol: 1e-4 };

export function createAdaptiveSpacetimeFE(opts = {}) {
  const P = Object.assign({}, ASFE, opts);
  const N = P.N, dx = P.L / (N - 1);
  const u = new Float64Array(N);
  for (let i = 0; i < N; i++) u[i] = Math.exp(-Math.pow((i * dx - 0.3) / 0.05, 2));
  const S = { t: 0, residual: 0, dtLocal: P.dt, refinements: 0 };

  function step() {
    /* gradient residual indicator -> local time-slab refinement */
    let maxGrad = 0;
    for (let i = 1; i < N - 1; i++) maxGrad = Math.max(maxGrad, Math.abs(u[i + 1] - u[i - 1]) / (2 * dx));
    S.residual = maxGrad * dx;
    const refine = S.residual > P.tol;
    S.dtLocal = refine ? P.dt * 0.5 : P.dt;
    if (refine) S.refinements++;
    const dt = S.dtLocal;
    const un = Float64Array.from(u);
    for (let i = 1; i < N - 1; i++) {
      const adv = P.c > 0 ? P.c * (u[i] - u[i - 1]) / dx : P.c * (u[i + 1] - u[i]) / dx;
      const diff = P.D * (u[i + 1] - 2 * u[i] + u[i - 1]) / (dx * dx);
      un[i] = u[i] + dt * (-adv + diff);
      if (!Number.isFinite(un[i])) un[i] = u[i];
    }
    u.set(un); S.t += dt;
    let peak = 0;
    for (let i = 0; i < N; i++) peak = Math.max(peak, u[i]);
    return { residual: S.residual, localTimeStep: S.dtLocal, peak: peak, t: S.t };
  }

  return { P, u, S, step };
}

export default { ASFE, createAdaptiveSpacetimeFE };
