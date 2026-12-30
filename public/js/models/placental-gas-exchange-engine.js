/* Human Atlas — placental gas exchange (educational only).
   Concurrent vs countercurrent maternal–fetal O2 / CO2 transfer. Units: mmHg. */
export const PLACENTA = { maternalPO2: 100, fetalPO2: 30, maternalPCO2: 32, fetalPCO2: 48, flow: 1, dt: 0.05 };
export function createPlacentalGasExchange(opts = {}) {
  const P = Object.assign({}, PLACENTA, opts);
  const S = { fetalPO2: P.fetalPO2, fetalPCO2: P.fetalPCO2, t: 0 };
  function step(dt = P.dt, countercurrent = true) {
    /* countercurrent raises the effective gradient (higher end-capillary PO2) */
    const eff = countercurrent ? 1.0 : 0.7;
    const o2Flux = P.flow * 0.02 * (P.maternalPO2 * eff - S.fetalPO2);
    const co2Flux = P.flow * 0.02 * (S.fetalPCO2 - P.maternalPCO2 * eff);
    S.fetalPO2 += dt * o2Flux;
    S.fetalPCO2 += dt * co2Flux;
    S.t += dt;
    return { fetalPO2: S.fetalPO2, fetalPCO2: S.fetalPCO2, o2Flux, co2Flux, countercurrent, t: S.t };
  }
  return { P, S, step };
}
export default { PLACENTA, createPlacentalGasExchange };
