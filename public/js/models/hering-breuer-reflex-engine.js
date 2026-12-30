/* Human Atlas — Hering–Breuer reflex (educational only).
   Pulmonary stretch receptor inspiratory off-switch. Units: mL, s. */
export const HB = { volume: 0, threshold: 800, gain: 0.005, dt: 0.01 };
export function createHeringBreuer(opts = {}) {
  const P = Object.assign({}, HB, opts);
  const S = { stretch: 0, offSwitch: 0, t: 0 };
  function step(dt = P.dt) {
    S.stretch = Math.max(0, P.volume - P.threshold) * P.gain;
    S.offSwitch += dt * (S.stretch - S.offSwitch) / 0.02;
    S.t += dt;
    return { stretchRate: S.stretch, inspiratoryOff: S.offSwitch > 0.5 ? 1 : 0, t: S.t };
  }
  return { P, S, step, setVolume: (v) => { P.volume = v; } };
}
export default { HB, createHeringBreuer };
