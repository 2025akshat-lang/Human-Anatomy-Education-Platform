/* Human Atlas — vestibulo-ocular reflex (educational only).
   Head velocity -> compensatory eye velocity loop with gain ~1. Units: deg/s, s. */
export const VOR = { gain: 0.9, tau: 0.02, canalGain: 0.4, freq: 1.0, amp: 30, dt: 0.002 };
export function createVOR(opts = {}) {
  const P = Object.assign({}, VOR, opts);
  const S = { t: 0, eyeVel: 0, headVel: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    S.headVel = P.amp * Math.sin(2 * Math.PI * P.freq * S.t);
    const target = -P.gain * P.canalGain * S.headVel / P.canalGain;
    S.eyeVel += dt * (target - S.eyeVel) / P.tau;
    return { headVelocity: S.headVel, eyeVelocity: S.eyeVel, gain: S.headVel !== 0 ? -S.eyeVel / S.headVel : 0, t: S.t };
  }
  return { P, S, step };
}
export default { VOR, createVOR };
