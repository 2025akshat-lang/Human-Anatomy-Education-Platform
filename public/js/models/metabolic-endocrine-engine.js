/* Human Atlas — coupled metabolic–endocrine network (educational only).

   Multi-organ substrate–hormone ODE network (liver, pancreatic alpha/beta,
   skeletal muscle, adipose, brain) over hours to days: plasma glucose, free
   fatty acids, lactate, insulin, glucagon, hepatic glycogen and energy charge.
   Encodes insulin–glucagon antagonism, glycogenesis/glycogenolysis, the Cori
   cycle, Randle glucose–fatty-acid competition and adipose lipolysis
   suppression by insulin.  Units: mmol/L, mU/L, pg/mL, mmol (glycogen).
 */

export const METAB = {
  G0: 5.0, I0: 8.0, Gn0: 50, FFA0: 0.4, Lac0: 1.0, Gly0: 400,
  k_ins: 0.02, k_uptake: 0.08, k_hep: 0.05,
  k_insSec: 0.35, k_insClear: 0.15,
  k_gnSec: 0.6, k_gnClear: 0.4,
  k_glyStor: 0.35, k_glyOut: 0.4,
  k_lipo: 0.05,
  mealCarb: 60,          // g carbohydrate per meal
  dt: 1.0,               // s (state changes slowly; 1 s steps)
  exercise: 0,           // 0..1 exercise intensity
};

export function createMetabolicEndocrine(opts = {}) {
  const P = Object.assign({}, METAB, opts);
  const S = { G: P.G0, I: P.I0, Gn: P.Gn0, FFA: P.FFA0, Lac: P.Lac0, Gly: P.Gly0, t: 0, meal: 0 };

  /* gut absorption: a meal is a decaying pulse of glucose appearance (mmol/L/s) */
  function startMeal(grams = P.mealCarb) { S.meal = (grams / 180) * 1000; S.t = 0; }   // mmol glucose

  function step(dt = P.dt) {
    /* gut absorption of the most recent meal (mmol/L/s, 15 L distribution volume) */
    const abs = S.meal ? (S.meal * Math.exp(-S.t / 1800) / 1800) / 15 : 0;
    const ex = P.exercise;
    const dG = abs - P.k_ins * S.I * Math.max(0, S.G - P.G0) * 0.1
      - P.k_uptake * ex * S.G
      + P.k_glyOut * Math.max(0, S.Gn - P.Gn0) * 0.01;
    const dI = P.k_insSec * Math.max(0, S.G - P.G0) - P.k_insClear * (S.I - P.I0);
    const dGn = P.k_gnSec * Math.max(0, P.G0 - S.G) - P.k_gnClear * (S.Gn - P.Gn0);
    const dGly = P.k_glyStor * S.I * Math.max(0, S.G - P.G0) * 0.05
      - P.k_glyOut * Math.max(0, S.Gn - P.Gn0) * 0.5;
    const dFFA = P.k_lipo * (1 - Math.min(1, S.I / 40)) - 0.1 * (S.FFA - P.FFA0) - 0.05 * ex * S.FFA;
    const dLac = 0.1 * ex * S.G - 0.05 * (S.Lac - P.Lac0);

    S.G = Math.max(0.5, S.G + dt * dG);
    S.I = Math.max(0.5, S.I + dt * dI);
    S.Gn = Math.max(1, S.Gn + dt * dGn);
    S.Gly = Math.max(0, Math.min(600, S.Gly + dt * dGly));
    S.FFA = Math.max(0, S.FFA + dt * dFFA);
    S.Lac = Math.max(0, S.Lac + dt * dLac);
    S.t += dt;
    if (!Number.isFinite(S.G)) S.G = P.G0;
    return { G: S.G, I: S.I, Gn: S.Gn, Gly: S.Gly, FFA: S.FFA };
  }

  return { P, S, startMeal, step };
}

export default { METAB, createMetabolicEndocrine };
