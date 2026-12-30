/* Human Atlas — mechanobiology feedback loop (educational only).

   Integrin focal-adhesion mechanosensing -> YAP/TAZ nuclear translocation ->
   fibroblast collagen synthesis vs MMP matrix degradation feedback.
   Units: arbitrary, Pa.
 */
export const MECHANO = { stiffness: 5e3, yap: 0.2, collagen: 1, mmp: 0.3, dt: 0.01 };

export function createMechanobiology(opts = {}) {
  const P = Object.assign({}, MECHANO, opts);
  const S = { yap: P.yap, collagen: P.collagen, mmp: P.mmp, t: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    /* stiffness-sensing: YAP nuclear fraction rises with matrix stiffness */
    const yapTarget = P.stiffness / (P.stiffness + 3000);
    S.yap += dt * (yapTarget - S.yap) / 1;
    S.collagen += dt * (0.2 + 0.8 * S.yap - 0.3 * S.mmp * S.collagen);
    S.mmp += dt * (0.1 + 0.2 * S.collagen - 0.2 * S.mmp);
    /* matrix stiffening from the deposited collagen feeds back */
    P.stiffness += dt * (200 * S.collagen - 0.01 * (P.stiffness - 3000));
    P.stiffness = Math.max(500, Math.min(1e5, P.stiffness));
    return { yapActivity: S.yap, collagen: S.collagen, mmp: S.mmp, matrixStiffness: P.stiffness, t: S.t };
  }
  return { P, S, step };
}

export default { MECHANO, createMechanobiology };
