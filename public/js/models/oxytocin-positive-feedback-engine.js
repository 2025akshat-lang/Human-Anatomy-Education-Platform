/* Human Atlas — oxytocin positive feedback (educational only).
   Ferguson stretch-driven pulsatile burst dynamics. Units: arbitrary, s. */
export const OXY = { stretch: 0, oxytocin: 1, pulse: 0, dt: 0.05 };
export function createOxytocinFeedback(opts = {}) {
  const P = Object.assign({}, OXY, opts);
  const S = { oxytocin: P.oxytocin, t: 0 };
  function step(dt = P.dt) {
    const drive = P.stretch * S.oxytocin * 0.5;                 // positive feedback
    S.oxytocin = Math.max(0, S.oxytocin + dt * (drive - 0.2 * S.oxytocin));
    S.t += dt;
    return { oxytocin: S.oxytocin, stretch: P.stretch, contractionStrength: S.oxytocin * P.stretch, t: S.t };
  }
  return { P, S, step, setStretch: (v) => { P.stretch = v; } };
}
export default { OXY, createOxytocinFeedback };
