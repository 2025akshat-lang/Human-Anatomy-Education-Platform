/* Human Atlas — renal ammoniagenesis (educational only).
   Proximal glutamine catabolism + distal NH3/NH4+ trapping. Units: mmol/L. */
export const AMMONIA = { glutamine: 1, nh4: 0.05, acidLoad: 1, dt: 0.1 };
export function createAmmoniagenesis(opts = {}) {
  const P = Object.assign({}, AMMONIA, opts);
  const S = { glutamine: P.glutamine, nh4: P.nh4, t: 0 };
  function step(dt = P.dt) {
    const flux = 0.1 * S.glutamine * (0.5 + P.acidLoad);
    S.glutamine = Math.max(0, S.glutamine - dt * flux * 0.1);
    S.nh4 += dt * (flux - 0.5 * S.nh4);
    S.t += dt;
    return { glutamine: S.glutamine, ammonium: S.nh4, acidLoad: P.acidLoad, t: S.t };
  }
  return { P, S, step };
}
export default { AMMONIA, createAmmoniagenesis };
