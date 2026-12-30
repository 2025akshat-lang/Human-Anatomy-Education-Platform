/* Human Atlas — Finite Difference Method stencil comparison (educational only).

   1D advection–diffusion  du/dt + c du/dx = D d2u/dx2  with 2nd-order central,
   4th-order central and 1st-order upwind stencils; exposes dispersion and
   numerical diffusion error against the exact solution.
 */
export const FDM = { N: 200, L: 1.0, c: 1.0, D: 0.005, T: 0.5, dt: 0.0005 };

export function createFDM(opts = {}) {
  const P = Object.assign({}, FDM, opts);
  const dx = P.L / (P.N - 1);
  const x = new Float64Array(P.N);
  for (let i = 0; i < P.N; i++) x[i] = i * dx;

  function exact(t) {
    const u = new Float64Array(P.N);
    for (let i = 0; i < P.N; i++) u[i] = Math.exp(-Math.pow(x[i] - P.c * t, 2) / 0.01);
    return u;
  }

  function run(scheme = 'central2') {
    let u = exact(0);
    const steps = Math.round(P.T / P.dt);
    for (let s = 0; s < steps; s++) {
      const un = Float64Array.from(u);
      for (let i = 2; i < P.N - 2; i++) {
        let adv;
        if (scheme === 'upwind') adv = P.c * (u[i] - u[i - 1]) / dx;
        else if (scheme === 'central4') adv = P.c * (-u[i + 2] + 8 * u[i + 1] - 8 * u[i - 1] + u[i - 2]) / (12 * dx);
        else adv = P.c * (u[i + 1] - u[i - 1]) / (2 * dx);
        const diff = P.D * (u[i + 1] - 2 * u[i] + u[i - 1]) / (dx * dx);
        un[i] = u[i] + P.dt * (-adv + diff);
      }
      u = un;
    }
    const ex = exact(P.T);
    let err = 0;
    for (let i = 0; i < P.N; i++) err += (u[i] - ex[i]) ** 2;
    return { u, exact: ex, l2error: Math.sqrt(err / P.N), dx, dt: P.dt };
  }

  return { P, x, exact, run };
}

export default { FDM, createFDM };
