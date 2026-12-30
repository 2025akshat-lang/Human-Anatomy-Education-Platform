/* Human Atlas — melatonin phase-response curve (educational only).
   Spectral irradiance PRC shift across circadian phase. Units: h, lux. */
export const PRC = { phase: 0, irradiance: 0, dt: 0.1 };
export function createMelatoninPRC(opts = {}) {
  const P = Object.assign({}, PRC, opts);
  const S = { phase: P.phase, shift: 0, t: 0 };
  function step(dt = P.dt) {
    /* light in the early biological night delays; late night advances */
    const response = Math.sin(2 * Math.PI * (S.phase - 0.25)) * P.irradiance / (P.irradiance + 100);
    S.shift += dt * response * 0.01;
    S.t += dt;
    return { phase: S.phase, phaseShift: S.shift, irradiance: P.irradiance, t: S.t };
  }
  return { P, S, step, set: (phase, lux) => { S.phase = phase; P.irradiance = lux; } };
}
export default { PRC, createMelatoninPRC };
