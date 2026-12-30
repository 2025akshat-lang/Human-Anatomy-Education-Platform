/* Human Atlas — PTH ultradian oscillations (educational only).
   Sigmoidal Ca2+–PTH hysteresis during rapid calcium ramps. Units: mmol/L, pg/mL. */
export const PTH_ULTRA = { ca: 1.2, pth: 30, dt: 0.1 };
export function createParathyroidUltradian(opts = {}) {
  const P = Object.assign({}, PTH_ULTRA, opts);
  const S = { ca: P.ca, pth: P.pth, t: 0 };
  function step(dt = P.dt, caInput = null) {
    if (caInput !== null) S.ca += dt * (caInput - S.ca) / 0.5;
    /* hysteresis: the PTH set-point lags the calcium signal */
    const target = 60 / (1 + Math.exp((S.ca - 1.2) * 10));
    S.pth += dt * (target - S.pth) / 0.8;
    S.t += dt;
    return { calcium: S.ca, pth: S.pth, t: S.t };
  }
  return { P, S, step };
}
export default { PTH_ULTRA, createParathyroidUltradian };
