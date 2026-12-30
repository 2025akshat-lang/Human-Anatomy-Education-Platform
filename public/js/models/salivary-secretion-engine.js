/* Human Atlas — salivary secretion (educational only).
   Acinar primary fluid + ductal Na+/HCO3- modification. Units: mL/min, mmol/L. */
export const SALIVA = { acinarRate: 0.5, stim: 1, dt: 0.05 };
export function createSalivary(opts = {}) {
  const P = Object.assign({}, SALIVA, opts);
  const S = { flow: 0.5, Na: 140, K: 5, t: 0 };
  function step(dt = P.dt) {
    S.flow += dt * (P.acinarRate * P.stim - S.flow) / 0.2;
    /* ductal modification: the faster the flow, the less time for Na reabsorption */
    const transit = 1 / Math.max(S.flow, 0.01);
    S.Na = 140 - 90 * (1 - Math.exp(-transit / 3));
    S.K = 5 + 25 * (1 - Math.exp(-transit / 3));
    S.t += dt;
    return { flow: S.flow, sodium: S.Na, potassium: S.K, t: S.t };
  }
  return { P, S, step };
}
export default { SALIVA, createSalivary };
