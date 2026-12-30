/* Human Atlas — sweat gland electrolyte (educational only).
   Cholinergic coil secretion + flow-rate-dependent ductal NaCl uptake. Units: mL/h, mmol/L. */
export const SWEAT = { rate: 0.5, cholinergic: 1, dt: 0.1 };
export function createSweatGland(opts = {}) {
  const P = Object.assign({}, SWEAT, opts);
  const S = { rate: 0.5, na: 60, cl: 60, t: 0 };
  function step(dt = P.dt) {
    S.rate += dt * (P.cholinergic * 0.5 - S.rate) / 0.5;
    /* faster flow -> less ductal reabsorption -> higher sweat NaCl */
    const reabs = 1 / (1 + S.rate);
    S.na = 140 * (1 - 0.6 * reabs);
    S.cl = S.na * 0.95;
    S.t += dt;
    return { sweatRate: S.rate, sodium: S.na, chloride: S.cl, t: S.t };
  }
  return { P, S, step };
}
export default { SWEAT, createSweatGland };
