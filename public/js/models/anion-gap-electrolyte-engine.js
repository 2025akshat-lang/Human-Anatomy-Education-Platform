/* Human Atlas — Stewart strong-ion approach (educational only).
   SID, A_tot and electroneutrality. Units: mmol/L. */
export const STEWART = { Na: 140, K: 4, Cl: 104, lactate: 1, albumin: 40, phosphate: 1.2 };
export function createStewartElectrolytes(opts = {}) {
  const P = Object.assign({}, STEWART, opts);
  function step() {
    const SID = P.Na + P.K - P.Cl - P.lactate;
    const A_tot = P.albumin * 0.25 + P.phosphate * 1.8;
    const anionGap = P.Na - (P.Cl + 24);
    return { SID, A_tot, anionGap, electroneutral: SID - A_tot };
  }
  return { P, step };
}
export default { STEWART, createStewartElectrolytes };
