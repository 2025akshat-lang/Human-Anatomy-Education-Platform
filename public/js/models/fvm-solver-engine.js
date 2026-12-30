/* Human Atlas — Finite Volume Method conservation solver (educational only).

   Cell-centred conservation law  du/dt + div F(u) = S  with Lax–Friedrichs,
   upwind and TVD van Leer slope-limited fluxes; guarantees exact telescoping
   discrete conservation across interior faces.
 */
export const FVM = { N: 200, L: 1.0, c: 1.0, T: 0.5, dt: 0.0005 };

export function vanLeer(r) { return (r + Math.abs(r)) / (1 + Math.abs(r)); }

export function createFVM(opts = {}) {
  const P = Object.assign({}, FVM, opts);
  const dx = P.L / (P.N - 1);
  const x = new Float64Array(P.N);
  for (let i = 0; i < P.N; i++) x[i] = i * dx;

  function initial() {
    const u = new Float64Array(P.N);
    for (let i = 0; i < P.N; i++) u[i] = (x[i] > 0.3 && x[i] < 0.5) ? 1 : 0;
    return u;
  }

  function flux(uL, uR, scheme) {
    if (scheme === 'laxfriedrichs') return 0.5 * (P.c * uL + P.c * uR) - 0.5 * Math.abs(P.c) * (uR - uL);
    return P.c > 0 ? P.c * uL : P.c * uR;      // upwind
  }

  function run(scheme = 'upwind') {
    let u = initial();
    const steps = Math.round(P.T / P.dt);
    let mass0 = 0;
    for (let i = 0; i < P.N; i++) mass0 += u[i] * dx;
    for (let s = 0; s < steps; s++) {
      /* TVD slopes (van Leer limiter) for the reconstruction */
      const slope = new Float64Array(P.N);
      for (let i = 1; i < P.N - 1; i++) {
        const dl = u[i] - u[i - 1], dr = u[i + 1] - u[i];
        const r = Math.abs(dl) > 1e-14 ? dr / dl : 0;
        slope[i] = 0.5 * vanLeer(r) * dl;
      }
      const F = new Float64Array(P.N + 1);
      for (let i = 1; i < P.N; i++) {
        const uL = u[i - 1] + 0.5 * slope[i - 1];
        const uR = u[i] - 0.5 * slope[i];
        F[i] = scheme === 'tvd' ? flux(uL, uR, 'upwind') : flux(u[i - 1], u[i], scheme);
      }
      F[0] = P.c * u[0]; F[P.N] = P.c * u[P.N - 1];
      const un = Float64Array.from(u);
      for (let i = 1; i < P.N - 1; i++) un[i] = u[i] - P.dt / dx * (F[i + 1] - F[i]);
      u = un;
    }
    let mass1 = 0;
    for (let i = 0; i < P.N; i++) mass1 += u[i] * dx;
    return { u, mass0, mass1, conservationDrift: Math.abs(mass1 - mass0) };
  }

  return { P, x, run, initial, vanLeer };
}

export default { FVM, vanLeer, createFVM };
