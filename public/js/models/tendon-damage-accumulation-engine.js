/* Human Atlas — tendon damage accumulation (educational only).

   Continuum damage variable D in [0, 0.99] with  sigma = (1 - D) sigma_0
   evolving under cyclic fatigue (Miner / Lemaitre power law) and stiffness
   degradation.  Units: Pa, cycles.
 */
export const TENDON_DMG = { sigma0: 1.2e9, strain: 0.04, k: 1e-7, m: 4, cyclesPerStep: 100, Dmax: 0.99 };

export function createTendonDamage(opts = {}) {
  const P = Object.assign({}, TENDON_DMG, opts);
  const S = { D: 0, cycles: 0, stiffness: 1 };
  function step(dt = 0.01) {
    S.cycles += P.cyclesPerStep;
    const sigma0 = P.sigma0 * P.strain;
    /* Lemaitre-type damage growth under the cyclic stress */
    S.D += P.k * Math.pow(sigma0 / 1e6, P.m) * P.cyclesPerStep;
    S.D = Math.min(P.Dmax, Math.max(0, S.D));
    S.stiffness = 1 - S.D;
    return { damage: S.D, stress: (1 - S.D) * sigma0, stiffness: S.stiffness, cycles: S.cycles };
  }
  return { P, S, step };
}

export default { TENDON_DMG, createTendonDamage };
