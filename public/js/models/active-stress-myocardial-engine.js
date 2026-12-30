/* Human Atlas — active-stress myocardial mechanics (educational only).

   Additive active-stress formulation  S = S_pas(E) + T_a(t) (f0 ⊗ f0),
   contrasted side-by-side with the active-strain shortening at matched preload.
   Units: Pa.
 */
export const ASM = { E: 1.0e4, Tpeak: 4.0e4, T: 0.8, preload: 0.05 };

export function createActiveStressMyocardial(opts = {}) {
  const P = Object.assign({}, ASM, opts);
  const S = { t: 0, Ta: 0, passive: 0, total: 0, strain: P.preload };
  function step(dt = 0.01) {
    S.t += dt;
    const ph = (S.t % P.T) / P.T;
    S.Ta = P.Tpeak * Math.pow(Math.sin(Math.PI * ph), 1.5);
    S.passive = P.E * S.strain;
    S.total = S.passive + S.Ta;
    /* matched-preload active-strain shortening proxy:  gamma = -Ta / (E + Ta) */
    const gamma = -S.Ta / (P.E + S.Ta);
    return { activeStress: S.Ta, passiveStress: S.passive, totalStress: S.total, activeStrainShortening: gamma, t: S.t };
  }
  return { P, S, step };
}

export default { ASM, createActiveStressMyocardial };
