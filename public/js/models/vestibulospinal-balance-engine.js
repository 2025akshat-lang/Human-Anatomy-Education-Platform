/* Human Atlas — multisensory balance fusion (educational only).
   Visual / vestibular / proprioceptive fusion. Units: rad, s. */
export const BALANCE = { wVis: 0.3, wVest: 0.3, wProp: 0.4, dt: 0.01 };
export function createBalanceFusion(opts = {}) {
  const P = Object.assign({}, BALANCE, opts);
  const S = { estimate: 0, t: 0 };
  function step(dt = P.dt, visual = 0, vestibular = 0, proprio = 0) {
    const fused = (P.wVis * visual + P.wVest * vestibular + P.wProp * proprio) / (P.wVis + P.wVest + P.wProp);
    S.estimate += dt * (fused - S.estimate) / 0.05;
    S.t += dt;
    return { estimate: S.estimate, visual, vestibular, proprio, t: S.t };
  }
  return { P, S, step };
}
export default { BALANCE, createBalanceFusion };
