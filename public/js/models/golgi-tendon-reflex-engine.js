/* Human Atlas — Golgi tendon reflex (educational only).
   Ib autogenic inhibition under high tendon tension. Units: N, s. */
export const GTO = { threshold: 20, gain: 0.5, tension: 0, dt: 0.01 };
export function createGolgiTendon(opts = {}) {
  const P = Object.assign({}, GTO, opts);
  const S = { inhibition: 0, t: 0 };
  function step(dt = P.dt) {
    const ib = Math.max(0, P.tension - P.threshold) / P.threshold;
    S.inhibition += dt * (P.gain * ib - S.inhibition) / 0.05;
    S.inhibition = Math.max(0, Math.min(1, S.inhibition));
    S.t += dt;
    return { ibRate: ib * 50, inhibition: S.inhibition, motorDrive: Math.max(0, 1 - S.inhibition), t: S.t };
  }
  return { P, S, step, setTension: (v) => { P.tension = v; } };
}
export default { GTO, createGolgiTendon };
