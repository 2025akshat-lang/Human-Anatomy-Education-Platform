/* Human Atlas — gastric acid secretion (educational only).
   Histamine / gastrin / ACh stimulation vs somatostatin; H+/K+-ATPase. Units: mmol/h. */
export const ACID = { histamine: 1, gastrin: 1, ach: 1, somatostatin: 0, vmax: 20, dt: 0.05 };
export function createGastricAcid(opts = {}) {
  const P = Object.assign({}, ACID, opts);
  const S = { secretion: 0, t: 0 };
  function step(dt = P.dt) {
    const stim = (P.histamine + P.gastrin + P.ach) / 3;
    const target = P.vmax * stim / (1 + P.somatostatin * 2 + stim);
    S.secretion += dt * (target - S.secretion) / 0.1;
    S.t += dt;
    return { acidSecretion: S.secretion, stimulus: stim, somatostatin: P.somatostatin, t: S.t };
  }
  return { P, S, step };
}
export default { ACID, createGastricAcid };
