/* Human Atlas — cell-cycle CDK oscillator (educational only).
   Tyson–Novak cyclin B–CDK1–APC/C hysteresis oscillator. Units: arbitrary, h. */
export const CYCLE = { cyclin: 0.1, cdk: 0.1, apc: 0, dt: 0.005, kSyn: 0.05 };
export function createCellCycleOscillator(opts = {}) {
  const P = Object.assign({}, CYCLE, opts);
  const S = { cyclin: P.cyclin, cdk: P.cdk, apc: P.apc, t: 0 };
  function step(dt = P.dt) {
    const act = Math.pow(S.cyclin, 2) / (0.5 + Math.pow(S.cyclin, 2));
    S.cdk = act;
    S.apc += dt * (act * 0.3 - S.apc) / 0.3;
    S.cyclin += dt * (P.kSyn - 0.4 * S.apc * S.cyclin - 0.01 * S.cyclin);
    S.cyclin = Math.max(0, S.cyclin);
    S.t += dt;
    return { cyclin: S.cyclin, cdk: S.cdk, apc: S.apc, phase: S.apc > 0.3 ? 'M' : 'interphase', t: S.t };
  }
  return { P, S, step };
}
export default { CYCLE, createCellCycleOscillator };
