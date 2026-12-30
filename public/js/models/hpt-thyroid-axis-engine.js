/* Human Atlas — HPT thyroid axis (educational only).
   TRH -> TSH -> T4 -> T3 deiodinase + negative feedback. Units: mIU/L, nmol/L. */
export const HPT = { trh: 1, tsh: 2, t4: 100, t3: 1.5, dt: 0.1 };
export function createThyroidAxis(opts = {}) {
  const P = Object.assign({}, HPT, opts);
  const S = { tsh: P.tsh, t4: P.t4, t3: P.t3, t: 0 };
  function step(dt = P.dt) {
    const feedback = 1 / (1 + S.t3 / 3);
    S.tsh += dt * (2 * P.trh * feedback - S.tsh) / 2;
    S.t4 += dt * (0.5 * S.tsh - 0.02 * S.t4);
    S.t3 += dt * (0.1 * S.t4 - 0.05 * S.t3);
    S.t += dt;
    return { tsh: S.tsh, t4: S.t4, t3: S.t3, t: S.t };
  }
  return { P, S, step };
}
export default { HPT, createThyroidAxis };
