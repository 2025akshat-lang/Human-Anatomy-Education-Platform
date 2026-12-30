/* Human Atlas — rectoanal reflex (educational only).
   Rectoanal inhibitory reflex + sphincter tone balance. Units: mmHg. */
export const RECTUM = { pressure: 0, threshold: 20, tone: 60, dt: 0.05 };
export function createRectoanal(opts = {}) {
  const P = Object.assign({}, RECTUM, opts);
  const S = { rair: 0, internal: P.tone, external: 80, t: 0 };
  function step(dt = P.dt, rectoPressure = 0) {
    const rair = rectoPressure > P.threshold ? 1 : 0;
    S.rair += dt * (rair - S.rair) / 0.2;
    S.internal = P.tone * (1 - 0.6 * S.rair);
    S.t += dt;
    return { rectoanalInhibitory: S.rair, internalTone: S.internal, externalTone: S.external, t: S.t };
  }
  return { P, S, step };
}
export default { RECTUM, createRectoanal };
