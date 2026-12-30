/* Human Atlas — neutrophil chemotaxis in a gradient (educational only).
   Biased ligand–receptor occupancy sensing across steep gradients. Units: um, s. */
export const CHEMO_N = { x: 0, gradient: 0.01, speed: 10, occupancy: 0, dt: 0.01, seed: 12345 };
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function createNeutrophilChemotaxis(opts = {}) {
  const P = Object.assign({}, CHEMO_N, opts);
  const rng = mulberry32(P.seed);
  const S = { x: P.x, t: 0 };
  function step(dt = P.dt) {
    const front = P.gradient * 1.1, back = P.gradient * 0.9;
    const bias = (front - back) / Math.max(front + back, 1e-9);   // occupancy difference
    S.x += dt * P.speed * bias + (rng() - 0.5) * 0.2;
    S.t += dt;
    return { position: S.x, receptorOccupancy: P.gradient * S.x, bias, t: S.t };
  }
  return { P, S, step };
}
export default { CHEMO_N, mulberry32, createNeutrophilChemotaxis };
