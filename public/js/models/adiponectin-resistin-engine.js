/* Human Atlas — adipokine balance (educational only).
   Adipocyte-size-coupled adiponectin vs resistin. Units: ug/mL, ng/mL. */
export const ADIPO = { cellSize: 1, adiponectin: 10, resistin: 5, dt: 0.1 };
export function createAdipokines(opts = {}) {
  const P = Object.assign({}, ADIPO, opts);
  const S = { adiponectin: P.adiponectin, resistin: P.resistin, t: 0 };
  function step(dt = P.dt) {
    /* hypertrophic adipocytes make less adiponectin and more resistin */
    const adTarget = 12 / Math.pow(P.cellSize, 1.5);
    const resTarget = 4 * P.cellSize;
    S.adiponectin += dt * (adTarget - S.adiponectin) / 2;
    S.resistin += dt * (resTarget - S.resistin) / 2;
    S.t += dt;
    return { adiponectin: S.adiponectin, resistin: S.resistin, insulinSensitivity: S.adiponectin / Math.max(S.resistin, 1e-9), t: S.t };
  }
  return { P, S, step };
}
export default { ADIPO, createAdipokines };
