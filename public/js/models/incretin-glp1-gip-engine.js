/* Human Atlas — incretin effect (educational only).
   Nutrient-evoked GLP-1 / GIP amplification of insulin secretion. Units: pmol/L. */
export const INCRETIN = { glucose: 0, glp1: 0, gip: 0, dt: 0.05 };
export function createIncretin(opts = {}) {
  const P = Object.assign({}, INCRETIN, opts);
  const S = { glp1: 0, gip: 0, t: 0 };
  function step(dt = P.dt, glucose = 0) {
    S.glp1 += dt * (20 * glucose / (glucose + 5) - S.glp1) / 0.2;
    S.gip += dt * (15 * glucose / (glucose + 5) - S.gip) / 0.2;
    S.t += dt;
    return { glp1: S.glp1, gip: S.gip, insulinAmplification: 1 + 0.04 * (S.glp1 + S.gip), t: S.t };
  }
  return { P, S, step };
}
export default { INCRETIN, createIncretin };
