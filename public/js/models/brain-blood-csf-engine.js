/* Human Atlas — brain–blood–CSF multiphysics (educational only).

   Couples cerebral arterial pulsatility, Biot poroelastic brain parenchyma
   strain (reused csf-brain-mechanics-engine) and the rigid-cranium
   Monro–Kellie volume constraint (V_brain + V_blood + V_CSF = const),
   outputting ICP, bidirectional aqueductal CSF flow and parenchymal pore
   pressure.  Units: Pa, mL, mL/s.
 */
import { createCSFBrainMechanics } from './csf-brain-mechanics-engine.js';

export const BBC = {
  Vskull: 1450, Vbrain: 1300, Vblood: 100, Vcsf: 50,    // mL
  arterialAmp: 0.06,        // fractional systolic expansion
  dt: 0.005,                // s
  HR: 70,
};

export function createBrainBloodCSF(opts = {}) {
  const P = Object.assign({}, BBC, opts);
  const csf = createCSFBrainMechanics({});
  const S = { t: 0, icp: 900, Vblood: P.Vblood, Vcsf: P.Vcsf, porePressure: 900, aqFlow: 0, brainStrain: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    const T = 60 / P.HR;
    const ph = (S.t % T) / T;
    /* arterial pulsatility expands the blood volume in systole */
    const pul = P.arterialAmp * Math.pow(Math.max(0, Math.sin(Math.PI * ph)), 2);
    S.Vblood = P.Vblood * (1 + pul);
    /* Monro–Kellie: the CSF compartment absorbs the volume change */
    S.Vcsf = P.Vskull - P.Vbrain - S.Vblood;
    /* poroelastic parenchymal response (Biot) */
    const r = csf.step(dt);
    S.icp = r.ICP;
    S.aqFlow = r.Qaq;
    S.porePressure = 0.6 * r.ICP;
    S.brainStrain = (S.Vcsf - P.Vcsf) / Math.max(P.Vcsf, 1);
    if (!Number.isFinite(S.icp)) S.icp = 900;
    return { icp: S.icp, aqFlow: S.aqFlow, porePressure: S.porePressure, brainStrain: S.brainStrain,
      Vblood: S.Vblood, Vcsf: S.Vcsf, totalCranialVolume: P.Vbrain + S.Vblood + S.Vcsf, t: S.t };
  }

  return { P, csf, S, step };
}

export default { BBC, createBrainBloodCSF };
