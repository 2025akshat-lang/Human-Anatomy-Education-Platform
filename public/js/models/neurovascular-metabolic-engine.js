/* Human Atlas — neurovascular–metabolic coupling (educational only).

   Extends the neurovascular haemodynamic model with cellular energy
   metabolism: ATP / phosphocreatine / lactate / O2 demand (CMRO2), coupling
   spiking energy cost to astrocytic NO / K+ arteriolar dilation and the BOLD
   signal.  Units: mM, mmHg, mL/100g/min.
 */
import { createNeurovascularNVU } from './neurovascular-hemodynamic-engine.js';

export const NVM = {
  ATP: 4.0, PCr: 8.0, lactate: 1.0, O2: 30,         // mM / mmHg
  kATPuse: 0.05, kGlyc: 0.02, kOx: 0.08, dt: 0.002,
};

export function createNeurovascularMetabolic(opts = {}) {
  const P = Object.assign({}, NVM, opts);
  const nvu = createNeurovascularNVU({});
  const S = { t: 0, ATP: P.ATP, PCr: P.PCr, lactate: P.lactate, O2: P.O2, CMRO2: 3.0, BOLD: 0, CBF: 1 };

  function step(dt = P.dt) {
    S.t += dt;
    const r = nvu.step(dt);
    S.CBF = r.CBF; S.BOLD = r.BOLD;
    /* metabolic demand proportional to the excitatory firing rate */
    const demand = P.kATPuse * r.E * 4 + P.kATPuse * 0.5;
    S.CMRO2 = 3.0 * (1 + 0.8 * r.E);
    /* phosphocreatine buffer -> ATP */
    S.PCr = Math.max(0.5, S.PCr + dt * (-demand * 2 + 0.05 * (P.PCr - S.PCr)));
    S.ATP = Math.max(0.5, S.ATP + dt * (demand * 2 * 0.6 - demand));
    /* oxygen delivery (CBF) vs consumption */
    const delivery = 0.08 * S.CBF;
    S.O2 = Math.max(5, S.O2 + dt * (delivery - S.CMRO2 * 0.01));
    /* anaerobic glycolysis when O2 is low */
    S.lactate = Math.max(0.2, S.lactate + dt * (P.kGlyc * Math.max(0, 25 - S.O2) * 0.01 - 0.05 * (S.lactate - P.lactate)));
    return { ATP: S.ATP, PCr: S.PCr, lactate: S.lactate, O2: S.O2, CMRO2: S.CMRO2,
      CBF: S.CBF, BOLD: S.BOLD, t: S.t };
  }

  return { P, nvu, S, step };
}

export default { NVM, createNeurovascularMetabolic };
