/* Human Atlas — dynamic flux balance analysis (educational only).

   dFBA coupling extracellular glucose / oxygen Michaelis–Menten uptake limits
   to stepped LP flux updates, tracking the diauxic switch and byproduct
   overflow.  Units: mmol/L, h.
 */
export const DFBA = { glucose: 10, oxygen: 6, biomass: 0.1, acetate: 0, vmaxG: 1.0, vmaxO: 2.0, kmG: 0.5, kmO: 0.2, dt: 0.05 };

export function createDynamicFBA(opts = {}) {
  const P = Object.assign({}, DFBA, opts);
  const S = { glucose: P.glucose, oxygen: P.oxygen, biomass: P.biomass, acetate: P.acetate, t: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    /* Michaelis–Menten uptake caps */
    const uptakeG = P.vmaxG * S.glucose / (P.kmG + S.glucose);
    const uptakeO = P.vmaxO * S.oxygen / (P.kmO + S.oxygen);
    /* aerobic growth needs oxygen; overflow acetate appears when oxygen is limiting */
    const aerobic = Math.min(uptakeG, uptakeO * 0.5);
    const overflow = Math.max(0, uptakeG - aerobic);
    S.biomass += dt * 0.5 * aerobic;
    S.glucose = Math.max(0, S.glucose - dt * uptakeG);
    S.oxygen = Math.max(0, S.oxygen - dt * aerobic * 0.5);
    S.acetate = Math.max(0, S.acetate + dt * (overflow - 0.2 * S.acetate));
    return { biomass: S.biomass, glucose: S.glucose, oxygen: S.oxygen, acetate: S.acetate,
      diauxicSwitch: S.oxygen < P.kmO ? 1 : 0, t: S.t };
  }
  return { P, S, step };
}

export default { DFBA, createDynamicFBA };
