/* Human Atlas — Borbély two-process sleep model (educational only).
   Homeostatic Process S exponential build-up/decay vs circadian Process C. Units: h. */
export const TWO_PROCESS = { S: 0.2, C: 0, awake: 1, tauBuild: 18, tauDecay: 4.2, dt: 0.05 };
export function createTwoProcessSleep(opts = {}) {
  const P = Object.assign({}, TWO_PROCESS, opts);
  const S = { S: P.S, t: 0 };
  function step(dt = P.dt) {
    if (P.awake) S.S += dt * (1 - S.S) / P.tauBuild;
    else S.S += dt * (0 - S.S) / P.tauDecay;
    const C = 0.5 * Math.sin(2 * Math.PI * (S.t % 24) / 24 - Math.PI / 2);
    S.t += dt;
    return { processS: S.S, processC: C, sleepPressure: S.S - C, t: S.t };
  }
  return { P, S, step, setAwake: (v) => { P.awake = v; } };
}
export default { TWO_PROCESS, createTwoProcessSleep };
