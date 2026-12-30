/* Human Atlas — cerebral swelling and intracranial pressure (educational only).

   Poroelastic + osmotic Donnan brain-parenchyma swelling coupled to the rigid
   cranium Monro–Kellie volume constraint
       V_brain + V_blood + V_CSF = V_skull = const
   generating the classic exponential intracranial pressure–volume curve.
   Units: mL, mmHg.
 */
export const SWELLING = {
  Vskull: 1450,           // mL
  Vbrain: 1300, Vblood: 100, VCSF: 50,
  compliance: 0.6,        // mL/mmHg at low pressure
  P0: 8,                  // mmHg baseline ICP
  osmoticGain: 0.9,       // mmHg per mL oedema volume
};

export function createCerebralSwelling(opts = {}) {
  const P = Object.assign({}, SWELLING, opts);

  /* exponential pressure–volume curve: dP/dV = (P - P0)/compliance */
  function icpForVolume(V) {
    const dV = V - P.Vskull;
    if (dV <= 0) return Math.max(0, P.P0 + dV / P.compliance);
    return P.P0 + P.compliance * Math.exp(dV / 10) - P.compliance;
  }

  function state(oedemaML = 0, csfShift = 0) {
    const volume = P.Vskull + oedemaML;
    const icp = icpForVolume(volume);
    return { volume, icp, compliance: 10 / Math.max(icp - P.P0 + 1, 1e-6) };
  }

  function curve(maxOedema = 40, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const dV = maxOedema * i / n;
      out.push({ oedema: dV, icp: state(dV).icp });
    }
    return out;
  }

  return { P, icpForVolume, state, curve };
}

export default { SWELLING, createCerebralSwelling };
