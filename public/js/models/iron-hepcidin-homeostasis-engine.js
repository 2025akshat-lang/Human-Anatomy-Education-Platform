/* Human Atlas — iron and hepcidin homeostasis (educational only).
   Ferroportin degradation feedback across gut / macrophage / liver. Units: mg, ug/L. */
export const IRON = { serumIron: 100, ferritin: 100, hepcidin: 20, absorption: 1.5, dt: 0.1 };
export function createIronHomeostasis(opts = {}) {
  const P = Object.assign({}, IRON, opts);
  const S = { serum: P.serumIron, ferritin: P.ferritin, hepcidin: P.hepcidin, t: 0 };
  function step(dt = P.dt) {
    const hTarget = 5 + 0.3 * S.ferritin;                     // iron-store-driven hepcidin
    S.hepcidin += dt * (hTarget - S.hepcidin) / 2;
    const abs = P.absorption * 30 / (1 + S.hepcidin / 20);   // ferroportin blocked by hepcidin
    S.serum += dt * (abs - 0.02 * S.serum);
    S.ferritin += dt * (0.05 * S.serum - 0.001 * S.ferritin);
    S.t += dt;
    return { serumIron: S.serum, ferritin: S.ferritin, hepcidin: S.hepcidin, absorption: abs, t: S.t };
  }
  return { P, S, step };
}
export default { IRON, createIronHomeostasis };
