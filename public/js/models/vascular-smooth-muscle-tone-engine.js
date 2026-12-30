/* Human Atlas — vascular smooth-muscle tone (educational only).
   MLCK vs MLCP Ca2+-sensitivity latch-bridge tension model. Units: Pa, uM. */
export const VSM = { ca: 0.2, mlck: 1, mlcp: 1, latch: 0, tension: 0, dt: 0.01 };
export function createVSMTone(opts = {}) {
  const P = Object.assign({}, VSM, opts);
  const S = { mlck: P.mlck, mlcp: P.mlcp, latch: 0, tension: 0, t: 0 };
  function step(dt = P.dt) {
    const mlckAct = P.ca / (P.ca + 0.3);
    const mlcpAct = 1 / (1 + P.ca * 0.5);
    const phosphorylated = mlckAct * S.mlck;
    S.latch += dt * (phosphorylated * 0.5 - S.latch * 0.2);
    S.tension += dt * ((phosphorylated + 0.5 * S.latch) - S.tension) / 0.5;
    S.t += dt;
    return { calcium: P.ca, mlckActivity: mlckAct, mlcpActivity: mlcpAct, latchBridge: S.latch, tension: S.tension, t: S.t };
  }
  return { P, S, step, setCalcium: (c) => { P.ca = c; } };
}
export default { VSM, createVSMTone };
