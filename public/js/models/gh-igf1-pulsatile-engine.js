/* Human Atlas — GH–IGF-1 ultradian axis (educational only).
   GHRH vs somatostatin ultradian GH spikes and hepatic IGF-1. Units: ng/mL. */
export const GH_AXIS = { ghrh: 0, somatostatin: 1, gh: 2, igf1: 200, dt: 0.05, seed: 12345 };
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function createGHAxis(opts = {}) {
  const P = Object.assign({}, GH_AXIS, opts);
  const rng = mulberry32(P.seed);
  const S = { gh: P.gh, igf1: P.igf1, t: 0 };
  function step(dt = P.dt) {
    /* ultradian GHRH pulse (~ every 3 h) opposed by tonic somatostatin */
    const pulse = (S.t % 10800) < 300 ? 1 : 0;
    const drive = pulse - 0.3 * P.somatostatin;
    S.gh = Math.max(0, S.gh + dt * (drive * 20 - 0.05 * S.gh) + 0.2 * (rng() - 0.5));
    S.igf1 += dt * (0.005 * S.gh - 0.0002 * S.igf1);
    S.t += dt;
    return { gh: S.gh, igf1: S.igf1, pulse: pulse, t: S.t };
  }
  return { P, S, step };
}
export default { GH_AXIS, mulberry32, createGHAxis };
