/* Human Atlas — micturition reflex (educational only).
   Detrusor compliance vs pontine storage/voiding switch. Units: mL, cmH2O. */
export const MICTURITION = { volume: 0, threshold: 300, compliance: 20, sphincterTone: 1, dt: 0.1 };
export function createMicturitionReflex(opts = {}) {
  const P = Object.assign({}, MICTURITION, opts);
  const S = { pressure: 0, voiding: 0, t: 0 };
  function step(dt = P.dt, inflow = 1) {
    P.volume = Math.max(0, P.volume + inflow * dt * 0.01);
    S.voiding = P.volume > P.threshold ? 1 : 0;
    if (S.voiding) P.volume = Math.max(0, P.volume - 20 * dt);
    S.pressure = P.volume / P.compliance;
    S.t += dt;
    return { volume: P.volume, detrusorPressure: S.pressure, voiding: S.voiding, sphincterTone: 1 - S.voiding * 0.8, t: S.t };
  }
  return { P, S, step };
}
export default { MICTURITION, createMicturitionReflex };
