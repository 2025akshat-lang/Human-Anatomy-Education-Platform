/* Human Atlas — basal ganglia action gating (educational only).
   Direct (Go) vs indirect (NoGo) action-selection competition. Units: arbitrary. */
export const BG = { goGain: 1.2, nogoGain: 1.0, threshold: 0.5, dt: 0.01 };
export function createBasalGanglia(opts = {}) {
  const P = Object.assign({}, BG, opts);
  const S = { go: 0, nogo: 0, t: 0 };
  function step(dt = P.dt, cortical = 1, dopamine = 1) {
    S.go += dt * (P.goGain * dopamine * cortical - S.go) / 0.05;
    S.nogo += dt * (P.nogoGain * (1 - dopamine * 0.5) * cortical - S.nogo) / 0.05;
    S.t += dt;
    const sel = S.go / (S.go + S.nogo + 1e-9);
    return { go: S.go, nogo: S.nogo, selection: sel, selected: sel > P.threshold ? 1 : 0, t: S.t };
  }
  return { P, S, step };
}
export default { BG, createBasalGanglia };
