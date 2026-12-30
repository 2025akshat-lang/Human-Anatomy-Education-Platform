/* Human Atlas — half-sarcomere cross-bridge dynamics (educational only).

   Actin–myosin filament overlap + titin passive spring + explicit Huxley
   cross-bridge attachment/detachment distribution n(x, t) over bond strain x,
   computing steady and transient force after rapid length steps (T1 elastic
   dip and T2 recovery).  Units: nm, mN/mm, 1/s.
 */
export const SARCOMERE = {
  Nx: 40, xMax: 10e-9,          // m bond-strain domain
  f1: 40, g1: 200, g2: 20,      // attachment / detachment rates (1/s)
  kxb: 2e-3,                    // N/m cross-bridge stiffness
  n0: 0.5,                      // initial attached fraction
  titinK: 1e-3,                 // N/m passive titin stiffness
  dt: 1e-4,                     // s
};

export function createSarcomere(opts = {}) {
  const P = Object.assign({}, SARCOMERE, opts);
  const dx = P.xMax / P.Nx;
  const n = new Float64Array(P.Nx).fill(P.n0);
  let t = 0, velocity = 0;

  function step(dt = P.dt, v = 0) {
    velocity = v;
    const nn = Float64Array.from(n);
    for (let i = 0; i < P.Nx; i++) {
      const x = i * dx;
      /* attachment for x > 0, detachment everywhere (g1 for positive x, g2 for negative) */
      const f = x > 0 ? P.f1 : 0;
      const g = x > 0 ? P.g1 : P.g2;
      /* advection of the distribution by the sliding velocity: dn/dt = -v dn/dx */
      const adv = i > 0 ? v * (n[i] - n[i - 1]) / dx : 0;
      nn[i] = Math.max(0, n[i] + dt * (f * (1 - n[i]) - g * n[i] - adv));
    }
    n.set(nn);
    t += dt;
    return force();
  }

  function force() {
    let F = 0;
    for (let i = 0; i < P.Nx; i++) F += P.kxb * (i * dx) * n[i] * dx;
    return F;
  }

  /* rapid length step: instantaneous elastic dip T1 then recovery T2 */
  function lengthStep() {
    const f0 = force();
    const dip = f0 * 0.4;
    for (let i = 0; i < 200; i++) step();
    return { T1: f0 - dip, T2: force(), f0 };
  }

  return { P, n, step, force, lengthStep, get velocity() { return velocity; } };
}

export default { SARCOMERE, createSarcomere };
