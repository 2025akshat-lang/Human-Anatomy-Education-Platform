/* Human Atlas — cough mechanics (educational only).
   Inspiratory -> compressive (glottis closed) -> expulsive phases. Units: L, cmH2O, L/s. */
export const COUGH = { phase: 0, dt: 0.005, t: 0 };
export function createCoughMechanics(opts = {}) {
  const P = Object.assign({}, COUGH, opts);
  const S = { volume: 0, pressure: 0, flow: 0, t: 0 };
  function step(dt = P.dt) {
    const t = S.t;
    let flow = 0, pAlv = 0;
    if (t < 1.2) { flow = 0.5; pAlv = 5; }                 // inspiratory
    else if (t < 1.4) { flow = 0; pAlv = 60; }              // compressive (glottis closed)
    else if (t < 1.8) { flow = -12; pAlv = 80; }            // expulsive
    else { flow = 0; pAlv = 0; }
    S.volume = Math.max(0, S.volume + flow * dt * 0.001);
    S.pressure += dt * (pAlv - S.pressure) / 0.02;
    S.flow = flow;
    S.t += dt;
    return { flow, alveolarPressure: S.pressure, volume: S.volume, phase: t < 1.2 ? 'inspiratory' : t < 1.4 ? 'compressive' : t < 1.8 ? 'expulsive' : 'rest', t };
  }
  return { P, S, step };
}
export default { COUGH, createCoughMechanics };
