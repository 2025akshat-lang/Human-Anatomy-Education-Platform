/* Human Atlas — macrophage M1/M2 polarisation (educational only).
   Bistable M1/M2 transcriptional toggle driven by IFN-gamma vs IL-4. Units: arbitrary. */
export const MACROPHAGE = { m1: 0.2, m2: 0.2, ifng: 0, il4: 0, dt: 0.05 };
export function createMacrophagePolarization(opts = {}) {
  const P = Object.assign({}, MACROPHAGE, opts);
  const S = { m1: P.m1, m2: P.m2, t: 0 };
  function step(dt = P.dt) {
    const a = 4, b = 1;
    S.m1 += dt * (a * P.ifng / (b + P.ifng + P.il4) + 0.5 - S.m1 * (1 + 2 * S.m2)) / 1;
    S.m2 += dt * (a * P.il4 / (b + P.ifng + P.il4) + 0.5 - S.m2 * (1 + 2 * S.m1)) / 1;
    S.m1 = Math.max(0, Math.min(1, S.m1)); S.m2 = Math.max(0, Math.min(1, S.m2));
    S.t += dt;
    return { m1: S.m1, m2: S.m2, phenotype: S.m1 > S.m2 ? 'M1' : 'M2', t: S.t };
  }
  return { P, S, step, set: (i, l) => { P.ifng = i; P.il4 = l; } };
}
export default { MACROPHAGE, createMacrophagePolarization };
