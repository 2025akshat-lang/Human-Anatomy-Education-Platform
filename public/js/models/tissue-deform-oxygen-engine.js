/* Human Atlas — tissue deformation–oxygen transport coupling (educational only).

   Finite tissue compression (J = det(F)) collapses the local capillary radius
   and the effective diffusivity D_eff(J); Krogh-cylinder O2 diffusion with
   Michaelis–Menten consumption then shows strain-induced local hypoxia.
   Units: m, m^2/s, mmHg.
 */
import { det3, safeDet } from '../biomech-core.js';

export const TDO = {
  D0: 1500,            // um^2/s effective O2 diffusivity
  rCap0: 3.0,          // um capillary radius
  spacing: 40,         // um inter-capillary distance
  Pcap: 95,            // mmHg
  P50: 26,             // mmHg Michaelis constant
  consumption: 0.4,
  strain: 0,           // applied compression (0..0.5)
  dt: 0.002,
};

export function createTissueDeformOxygen(opts = {}) {
  const P = Object.assign({}, TDO, opts);
  const S = { t: 0, J: 1, rCap: P.rCap0, Deff: P.D0, minPO2: P.Pcap, hypoxicFraction: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    const e = P.strain;
    const F = [1 - e, 0, 0, 0, 1 + 0.5 * e, 0, 0, 0, 1 + 0.5 * e];
    S.J = det3(F);
    if (!Number.isFinite(S.J) || S.J < 0.05) S.J = 0.05;
    /* capillary radius and diffusivity collapse with the deformation */
    S.rCap = P.rCap0 * Math.pow(S.J, 1 / 3);
    S.Deff = P.D0 * Math.pow(S.J, 2 / 3);
    /* Krogh-cylinder radial O2 profile: d/dr(r D dP/dr) = r * consumption */
    let minP = P.Pcap, hyp = 0, n = 0;
    for (let i = 0; i < 12; i++) {
      const r = S.rCap + (P.spacing / 2 - S.rCap) * i / 11;
      const drop = P.consumption * Math.pow(r - S.rCap, 2) / (4 * Math.max(S.Deff, 1e-9)) * 20;
      const po2 = Math.max(0, P.Pcap - drop * (P.Pcap / (P.P50 + P.Pcap)));
      minP = Math.min(minP, po2);
      if (po2 < 10) hyp++;
      n++;
    }
    S.minPO2 = minP;
    S.hypoxicFraction = hyp / Math.max(n, 1);
    return { J: S.J, capillaryRadius: S.rCap, diffusivity: S.Deff, minPO2: S.minPO2,
      hypoxicFraction: S.hypoxicFraction, t: S.t };
  }

  return { P, S, step, setStrain: (e) => { P.strain = e; } };
}

export default { TDO, createTissueDeformOxygen };
