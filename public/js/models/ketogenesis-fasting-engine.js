/* Human Atlas — ketogenesis during fasting (educational only).
   Hepatic beta-oxidation acetyl-CoA spillover -> BHB / acetoacetate. Units: mmol/L, h. */
export const KETO = { glucose: 5, acetylCoA: 0.5, bhb: 0.1, acetoacetate: 0.05, fasting: 0, dt: 0.1 };
export function createKetogenesis(opts = {}) {
  const P = Object.assign({}, KETO, opts);
  const S = { acetylCoA: P.acetylCoA, bhb: P.bhb, acetoacetate: P.acetoacetate, glucose: P.glucose, t: 0 };
  function step(dt = P.dt) {
    const spill = Math.max(0, 1 - S.glucose / 5);             // low glucose -> beta-oxidation spillover
    S.acetylCoA += dt * (spill * 2 - 0.5 * S.acetylCoA);
    const ket = 0.4 * S.acetylCoA;
    S.acetoacetate += dt * (ket * 0.4 - 0.05 * S.acetoacetate);
    S.bhb += dt * (ket * 0.6 - 0.03 * S.bhb);
    S.glucose = Math.max(2, S.glucose - dt * 0.02 * (1 + P.fasting));
    S.t += dt;
    return { acetylCoA: S.acetylCoA, bhb: S.bhb, acetoacetate: S.acetoacetate, glucose: S.glucose, t: S.t };
  }
  return { P, S, step };
}
export default { KETO, createKetogenesis };
