/* Human Atlas — diving reflex bradycardia (educational only).
   Trigeminal cold immersion vagal + peripheral vasoconstriction. Units: bpm, s. */
export const DIVING = { hr: 70, immersion: 0, dt: 0.1 };
export function createDivingReflex(opts = {}) {
  const P = Object.assign({}, DIVING, opts);
  const S = { hr: P.hr, svr: 1, t: 0 };
  function step(dt = P.dt) {
    const targetHR = P.hr * (1 - 0.35 * P.immersion);
    S.hr += dt * (targetHR - S.hr) / 2;
    S.svr += dt * (1 + 1.5 * P.immersion - S.svr) / 3;
    S.t += dt;
    return { heartRate: S.hr, svr: S.svr, immersion: P.immersion, t: S.t };
  }
  return { P, S, step, setImmersion: (v) => { P.immersion = v; } };
}
export default { DIVING, createDivingReflex };
