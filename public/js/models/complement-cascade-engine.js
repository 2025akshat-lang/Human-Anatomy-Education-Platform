/* Human Atlas — complement cascade (educational only).
   C3 tick-over amplification loop regulated by Factor H / I. Units: arbitrary. */
export const COMPLEMENT = { c3: 1, c3b: 0.01, c5b9: 0, factorH: 1, dt: 0.01 };
export function createComplement(opts = {}) {
  const P = Object.assign({}, COMPLEMENT, opts);
  const S = { c3: P.c3, c3b: P.c3b, mac: P.c5b9, t: 0 };
  function step(dt = P.dt) {
    const tickover = 0.01 * S.c3;
    const amp = 0.5 * S.c3b * S.c3 / (1 + P.factorH);
    S.c3 = Math.max(0, S.c3 - dt * (tickover + amp));
    S.c3b = Math.max(0, S.c3b + dt * (tickover + amp - 0.2 * S.c3b / (1 + P.factorH)));
    S.mac += dt * (0.1 * S.c3b - 0.05 * S.mac);
    S.t += dt;
    return { c3: S.c3, c3b: S.c3b, mac: S.mac, t: S.t };
  }
  return { P, S, step };
}
export default { COMPLEMENT, createComplement };
