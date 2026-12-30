/* Human Atlas — pharyngeal swallowing sequence (educational only).
   Sequential bolus pressure wave + airway protection timing. Units: mmHg, s. */
export const SWALLOW = { dt: 0.01, t: 0, phases: ['oral', 'pharyngeal', 'esophageal'] };
export function createSwallowing(opts = {}) {
  const P = Object.assign({}, SWALLOW, opts);
  const S = { t: 0, pressure: 0, airwayClosed: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    const t = S.t;
    const pressure = t < 0.3 ? 5 : t < 0.8 ? 40 * Math.sin(Math.PI * (t - 0.3) / 0.5) : t < 1.5 ? 25 * Math.exp(-(t - 0.8) * 2) : 0;
    S.airwayClosed = (t > 0.25 && t < 0.9) ? 1 : 0;
    S.pressure += dt * (pressure - S.pressure) / 0.02;
    return { pressure: S.pressure, airwayClosed: S.airwayClosed, phase: t < 0.3 ? 'oral' : t < 0.9 ? 'pharyngeal' : 'esophageal', t };
  }
  return { P, S, step };
}
export default { SWALLOW, createSwallowing };
