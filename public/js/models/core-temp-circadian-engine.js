/* Human Atlas — core temperature circadian rhythm (educational only).
   Coupled SCN thermal setpoint rhythm and distal heat-loss phase lag. Units: deg C, h. */
export const TEMP_CIRC = { setpoint: 36.8, temp: 36.8, amp: 0.4, lag: 1.5, dt: 0.05 };
export function createCoreTempCircadian(opts = {}) {
  const P = Object.assign({}, TEMP_CIRC, opts);
  const S = { temp: P.temp, t: 0 };
  function step(dt = P.dt) {
    const sp = P.setpoint - P.amp * Math.cos(2 * Math.PI * (S.t - P.lag) / 24);
    S.temp += dt * (sp - S.temp) / 0.5;
    S.t += dt;
    return { coreTemp: S.temp, setpoint: sp, distalSkinTemp: S.temp - 2 - 0.5 * Math.sin(2 * Math.PI * S.t / 24), t: S.t };
  }
  return { P, S, step };
}
export default { TEMP_CIRC, createCoreTempCircadian };
