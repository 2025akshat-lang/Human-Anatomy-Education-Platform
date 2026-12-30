/* Human Atlas — Na+/K+-ATPase pump (educational only).
   Post–Albers 3Na+/2K+ electrogenic flux vs leak steady state. Units: mV, mM. */
export const PUMP = { nai: 15, nao: 140, ki: 140, ko: 4, v: -70, dt: 0.01 };
export function createNaKPump(opts = {}) {
  const P = Object.assign({}, PUMP, opts);
  const S = { nai: P.nai, ki: P.ki, v: P.v, t: 0 };
  function step(dt = P.dt) {
    const pump = 0.5 * Math.pow(S.nai / 15, 1.5) / (Math.pow(S.nai / 15, 1.5) + 1) * P.ko / (P.ko + 1.5);
    const naLeak = 0.02 * (P.nao - S.nai), kLeak = 0.02 * (P.ki - P.ko) * 0.05;
    S.nai += dt * (naLeak - 3 * pump * 0.1);
    S.ki += dt * (2 * pump * 0.1 - kLeak);
    S.v += dt * (-70 - S.v - 10 * pump) / 0.1;
    S.t += dt;
    return { pumpFlux: pump, nai: S.nai, ki: S.ki, membranePotential: S.v, t: S.t };
  }
  return { P, S, step };
}
export default { PUMP, createNaKPump };
