/* Human Atlas — satiety signalling (educational only).
   Short-term ghrelin meal pulse vs slow adipose leptin feedback. Units: ng/mL, h. */
export const SATIETY = { ghrelin: 1, leptin: 10, meal: 0, adipose: 1, dt: 0.1 };
export function createSatiety(opts = {}) {
  const P = Object.assign({}, SATIETY, opts);
  const S = { ghrelin: P.ghrelin, leptin: P.leptin, t: 0 };
  function step(dt = P.dt) {
    S.ghrelin += dt * ((1 - 0.7 * P.meal) - S.ghrelin) / 1;
    S.leptin += dt * (10 * P.adipose - S.leptin) / 20;
    S.t += dt;
    return { ghrelin: S.ghrelin, leptin: S.leptin, satiety: S.leptin / (10 + S.ghrelin), t: S.t };
  }
  return { P, S, step, setMeal: (v) => { P.meal = v; } };
}
export default { SATIETY, createSatiety };
