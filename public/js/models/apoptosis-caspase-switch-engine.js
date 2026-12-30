/* Human Atlas — apoptosis caspase bistable switch (educational only).
   Mitochondrial MOMP / XIAP bistable caspase-3 commitment switch. Units: arbitrary. */
export const APOPTOSIS = { caspase3: 0.05, xiap: 1, moMP: 0, dt: 0.01 };
export function createApoptosisSwitch(opts = {}) {
  const P = Object.assign({}, APOPTOSIS, opts);
  const S = { c3: P.caspase3, xiap: P.xiap, t: 0 };
  function step(dt = P.dt) {
    /* bistable positive feedback: caspase-3 cleaves XIAP and self-activates */
    const act = P.moMP + 0.6 * Math.pow(S.c3, 2) / (0.1 + Math.pow(S.c3, 2));
    S.c3 += dt * (act * (1 - S.c3) * 2 - 0.3 * S.xiap * S.c3);
    S.xiap = Math.max(0, S.xiap - dt * 0.5 * S.c3);
    S.c3 = Math.max(0, Math.min(1, S.c3));
    S.t += dt;
    return { caspase3: S.c3, xiap: S.xiap, committed: S.c3 > 0.5 ? 1 : 0, t: S.t };
  }
  return { P, S, step, setMOMP: (v) => { P.moMP = v; } };
}
export default { APOPTOSIS, createApoptosisSwitch };
