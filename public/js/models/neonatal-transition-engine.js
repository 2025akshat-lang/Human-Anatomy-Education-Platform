/* Human Atlas — neonatal circulatory transition (educational only).
   First-breath PVR drop and functional closure of the fetal shunts. Units: s, mmHg. */
export const NEONATE = { pvr: 60, svr: 40, fo: 0.33, da: 0.9, t: 0, dt: 0.1 };
export function createNeonatalTransition(opts = {}) {
  const P = Object.assign({}, NEONATE, opts);
  const S = { pvr: P.pvr, fo: P.fo, da: P.da, t: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    /* first breath drops PVR over a few minutes */
    S.pvr += dt * (8 - S.pvr) / 300;
    S.fo = P.fo * Math.exp(-S.t / 600);
    S.da = P.da * Math.exp(-S.t / 3600);
    return { pvr: S.pvr, foramenOvale: S.fo, ductusArteriosus: S.da, t: S.t };
  }
  return { P, S, step };
}
export default { NEONATE, createNeonatalTransition };
