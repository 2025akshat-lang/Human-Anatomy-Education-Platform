/* Human Atlas — posterior predictive propagation (educational only).

   Draws parameter vectors from a maintained posterior ensemble and propagates
   forward predictive trajectories, reporting the empirical 90 % predictive
   band coverage.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const PP = { nDraw: 64, tau: 1.0, truth: 1.0, seed: 12345 };

export function createPosteriorPredictive(opts = {}) {
  const P = Object.assign({}, PP, opts);
  const rng = mulberry32(P.seed);
  /* posterior ensemble over a single decay-rate parameter */
  const theta = Array.from({ length: P.nDraw }, () => P.truth * (1 + 0.15 * gauss(rng)));
  let t = 0;
  const trajectories = theta.map(() => []);

  function step(dt = 0.05) {
    t += dt;
    const vals = theta.map((th, i) => {
      const v = Math.exp(-th * t / P.tau);
      trajectories[i].push(v);
      return v;
    });
    const sorted = Float32Array.from(vals).sort();
    const p05 = sorted[Math.floor(0.05 * sorted.length)], p50 = sorted[Math.floor(0.5 * sorted.length)], p95 = sorted[Math.floor(0.95 * sorted.length)];
    const truthVal = Math.exp(-P.truth * t / P.tau);
    const covered = truthVal >= p05 && truthVal <= p95 ? 1 : 0;
    return { t, mean: p50, p05, p95, truth: truthVal, covered };
  }

  return { P, step, theta, trajectories };
}

export default { PP, mulberry32, gauss, createPosteriorPredictive };
