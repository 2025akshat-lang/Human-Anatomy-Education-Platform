/* Human Atlas — medullary urea recycling (educational only).
   Inner-medullary UT-A1/UT-A3 osmotic gradient build-up. Units: mmol/L, mOsm/kg. */
export const UREA_REC = { urea: 10, gradient: 300, uta: 1, dt: 0.1 };
export function createUreaRecycling(opts = {}) {
  const P = Object.assign({}, UREA_REC, opts);
  const S = { urea: P.urea, gradient: P.gradient, t: 0 };
  function step(dt = P.dt) {
    const reabsorbed = 0.05 * P.uta * S.urea;
    S.urea += dt * (0.4 - reabsorbed + 0.02 * S.gradient);
    S.gradient += dt * (0.5 * reabsorbed - 0.001 * S.gradient);
    S.t += dt;
    return { urea: S.urea, medullaryGradient: S.gradient, t: S.t };
  }
  return { P, S, step };
}
export default { UREA_REC, createUreaRecycling };
