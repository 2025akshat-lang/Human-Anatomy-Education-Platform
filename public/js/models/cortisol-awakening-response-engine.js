/* Human Atlas — cortisol awakening response (educational only).
   Morning light-gated adrenal ACTH sensitivity spike. Units: nmol/L, h. */
export const CAR = { cortisol: 200, wakeTime: 7, light: 1, dt: 0.02 };
export function createCortisolAwakening(opts = {}) {
  const P = Object.assign({}, CAR, opts);
  const S = { cortisol: P.cortisol, t: 0 };
  function step(dt = P.dt) {
    const sinceWake = S.t - P.wakeTime;
    const car = sinceWake > 0 && sinceWake < 1.5 ? Math.exp(-Math.pow((sinceWake - 0.5) / 0.4, 2)) * 250 * P.light : 0;
    S.cortisol += dt * ((200 + car) - S.cortisol) / 0.4;
    S.t += dt;
    return { cortisol: S.cortisol, carResponse: car, t: S.t };
  }
  return { P, S, step };
}
export default { CAR, createCortisolAwakening };
