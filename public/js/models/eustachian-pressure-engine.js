/* Human Atlas — Eustachian tube pressure equalisation (educational only).
   Middle-ear gas absorption vs swallow-driven opening. Units: Pa, s. */
export const EUSTACHIAN = { P_atm: 101325, P0: 101325, absorb: 0.5, swallowPeriod: 20, openTime: 0.4, dt: 0.05 };
export function createEustachian(opts = {}) {
  const P = Object.assign({}, EUSTACHIAN, opts);
  const S = { Pme: P.P0, t: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    S.Pme -= P.absorb * dt;                              // gas absorption
    const swallow = (S.t % P.swallowPeriod) < P.openTime;
    if (swallow) S.Pme += dt * (P.P_atm - S.Pme) / 0.05;
    return { middleEarPressure: S.Pme, pressureDiff: P.P_atm - S.Pme, swallowing: swallow ? 1 : 0, t: S.t };
  }
  return { P, S, step };
}
export default { EUSTACHIAN, createEustachian };
