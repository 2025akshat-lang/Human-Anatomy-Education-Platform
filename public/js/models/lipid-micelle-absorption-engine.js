/* Human Atlas — lipid micelle absorption (educational only).
   Lipase hydrolysis + micellar unstirred-layer diffusion. Units: mmol, s. */
export const LIPID = { triglyceride: 10, lipase: 1, kHyd: 0.05, kDiff: 0.02, dt: 0.1 };
export function createLipidAbsorption(opts = {}) {
  const P = Object.assign({}, LIPID, opts);
  const S = { tg: P.triglyceride, fa: 0, absorbed: 0, t: 0 };
  function step(dt = P.dt) {
    const hyd = P.kHyd * P.lipase * S.tg * dt;
    S.tg = Math.max(0, S.tg - hyd);
    S.fa += hyd * 3;
    const abs = P.kDiff * S.fa * dt;
    S.fa = Math.max(0, S.fa - abs);
    S.absorbed += abs;
    S.t += dt;
    return { triglyceride: S.tg, fattyAcid: S.fa, absorbed: S.absorbed, t: S.t };
  }
  return { P, S, step };
}
export default { LIPID, createLipidAbsorption };
