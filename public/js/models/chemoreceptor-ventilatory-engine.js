/* Human Atlas — chemoreceptor ventilatory drive (educational only).
   Central medullary CO2/H+ vs carotid-body O2 drive. Units: mmHg, L/min. */
export const CHEMO = { PaCO2: 40, PaO2: 95, centralGain: 2.5, peripheralGain: 3.0, dt: 0.1 };
export function createChemoreceptorDrive(opts = {}) {
  const P = Object.assign({}, CHEMO, opts);
  const S = { ventilation: 6, t: 0 };
  function step(dt = P.dt) {
    const central = P.centralGain * Math.max(0, P.PaCO2 - 35);
    const peripheral = P.peripheralGain * Math.max(0, (60 - P.PaO2) / 10);
    const target = 4 + central + peripheral;
    S.ventilation += dt * (target - S.ventilation) / 1.0;
    S.t += dt;
    return { ventilation: S.ventilation, centralDrive: central, peripheralDrive: peripheral, t: S.t };
  }
  return { P, S, step };
}
export default { CHEMO, createChemoreceptorDrive };
