/* Human Atlas — transcellular potassium shift (educational only).
   Na+/K+-ATPase shift by insulin, beta-tone and extracellular pH. Units: mmol/L. */
export const K_SHIFT = { K_ecf: 4.0, insulin: 1, beta: 1, pH: 7.4, dt: 0.05 };
export function createPotassiumShift(opts = {}) {
  const P = Object.assign({}, K_SHIFT, opts);
  const S = { kEcf: P.K_ecf, t: 0 };
  function step(dt = P.dt) {
    const uptake = 0.05 * (P.insulin + P.beta) + 0.3 * (7.4 - P.pH);
    S.kEcf = Math.max(1.5, S.kEcf - dt * uptake * (S.kEcf - 3.5));
    S.t += dt;
    return { potassium: S.kEcf, insulin: P.insulin, pH: P.pH, t: S.t };
  }
  return { P, S, step };
}
export default { K_SHIFT, createPotassiumShift };
