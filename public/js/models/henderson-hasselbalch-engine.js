/* Human Atlas — bicarbonate buffer / Davenport diagram (educational only).
   pH = pK + log10([HCO3-] / (0.03 * PaCO2)). Units: mmHg, mmol/L. */
export const HH_BUF = { pK: 6.1, HCO3: 24, PaCO2: 40, solubility: 0.03 };
export function createHendersonHasselbalch(opts = {}) {
  const P = Object.assign({}, HH_BUF, opts);
  const S = { hco3: P.HCO3, pco2: P.PaCO2 };
  function step() {
    const ph = P.pK + Math.log10(S.hco3 / Math.max(P.solubility * S.pco2, 1e-9));
    return { pH: ph, hco3: S.hco3, pco2: S.pco2, dissolvedCO2: P.solubility * S.pco2 };
  }
  return { P, S, step, set: (hco3, pco2) => { S.hco3 = hco3; S.pco2 = pco2; } };
}
export default { HH_BUF, createHendersonHasselbalch };
