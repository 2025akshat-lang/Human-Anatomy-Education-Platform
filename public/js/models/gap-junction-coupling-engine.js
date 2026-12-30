/* Human Atlas — gap junction coupling (educational only).
   Voltage-gated connexin transjunctional conductance g_j(V_j). Units: nS, mV. */
export const GAP = { vj: 0, gj: 100, dt: 0.01 };
export function createGapJunction(opts = {}) {
  const P = Object.assign({}, GAP, opts);
  const S = { vj: P.vj, t: 0 };
  function step(dt = P.dt) {
    /* Vj-gating: conductance falls at large transjunctional voltages */
    const g = P.gj / (1 + Math.exp((Math.abs(S.vj) - 50) / 8));
    S.t += dt;
    return { transjunctionalVoltage: S.vj, conductance: g, current: g * S.vj / 1000, t: S.t };
  }
  return { P, S, step, setVj: (v) => { S.vj = v; } };
}
export default { GAP, createGapJunction };
