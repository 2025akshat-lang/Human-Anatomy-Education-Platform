/* Human Atlas — Melzack–Wall gate control (educational only).
   A-beta vs C-fibre dorsal horn inhibition. Units: arbitrary. */
export const GATE = { abeta: 0, c: 0, dt: 0.01 };
export function createGateControl(opts = {}) {
  const P = Object.assign({}, GATE, opts);
  const S = { gate: 1, t: 0 };
  function step(dt = P.dt) {
    /* the gate closes with A-beta input and opens with C-fibre input */
    const target = 1 / (1 + P.abeta) * (1 + 2 * P.c);
    S.gate += dt * (target - S.gate) / 0.05;
    S.gate = Math.max(0, Math.min(3, S.gate));
    S.t += dt;
    return { gate: S.gate, pain: S.gate * P.c, abeta: P.abeta, c: P.c, t: S.t };
  }
  return { P, S, step };
}
export default { GATE, createGateControl };
