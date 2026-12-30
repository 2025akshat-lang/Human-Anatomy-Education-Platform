/* Human Atlas — lung parenchymal tissue elasticity (educational only).

   Parenchymal strain-energy elasticity combining isotropic alveolar septal
   tension with elastin / collagen recruitment (nonlinear stiffening near TLC)
   across regional gravitational pleural-pressure gradients.
   Units: cmH2O, L, g/cm^3.
 */
export const LUNG_TISSUE = {
  E0: 5.0,                 // cmH2O baseline parenchymal stiffness
  collagenOnset: 0.7,      // fractional strain at which collagen recruits
  collagenGain: 40,        // stiffening multiplier
  gradient: 0.25,          // cmH2O/cm vertical pleural pressure gradient
  height: 30,              // cm lung height
  P_tp_top: -8,            // cmH2O
};

export function createLungTissue(opts = {}) {
  const P = Object.assign({}, LUNG_TISSUE, opts);

  function strainEnergy(strain) {
    const e = Math.max(0, strain);
    const base = 0.5 * P.E0 * e * e;
    const collagen = e > P.collagenOnset ? 0.5 * P.E0 * P.collagenGain * Math.pow(e - P.collagenOnset, 2) : 0;
    return base + collagen;
  }

  function stress(strain) {
    const e = Math.max(0, strain);
    const base = P.E0 * e;
    const collagen = e > P.collagenOnset ? P.E0 * P.collagenGain * (e - P.collagenOnset) : 0;
    return base + collagen;
  }

  /* regional distribution: pressure increases from apex to base */
  function regional() {
    const out = [];
    for (let i = 0; i <= 10; i++) {
      const z = P.height * i / 10;                 // cm from the apex
      const ptp = P.P_tp_top + P.gradient * z;
      const strain = Math.min(1, Math.max(0, (ptp + 10) / 30));
      out.push({ z, P_tp: ptp, strain, stress: stress(strain), energy: strainEnergy(strain) });
    }
    return out;
  }

  return { P, strainEnergy, stress, regional };
}

export default { LUNG_TISSUE, createLungTissue };
