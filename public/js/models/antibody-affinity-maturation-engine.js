/* Human Atlas — antibody affinity maturation (educational only).
   Germinal-centre mutation–selection affinity drift. Units: 1/Kd. */
export const GC = { affinity: 1, mutation: 0.02, selection: 0.1, dt: 0.05, seed: 12345 };
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function createAffinityMaturation(opts = {}) {
  const P = Object.assign({}, GC, opts);
  const rng = mulberry32(P.seed);
  const S = { affinity: P.affinity, t: 0 };
  function step(dt = P.dt) {
    const delta = (rng() - 0.5) * P.mutation;
    S.affinity = Math.max(0.1, S.affinity * (1 + delta) + P.selection * 0.01 * S.affinity);
    S.t += dt;
    return { affinity: S.affinity, kd: 1 / S.affinity, t: S.t };
  }
  return { P, S, step };
}
export default { GC, mulberry32, createAffinityMaturation };
