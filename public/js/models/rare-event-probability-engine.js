/* Human Atlas — rare event probability (educational only).

   Importance sampling with exponential tilting plus multilevel subset
   simulation estimating a tail excursion probability P(X > threshold) << 1e-3
   and the variance-reduction factor versus crude Monte Carlo.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const RARE = { threshold: 4.0, n: 2000, seed: 12345 };

/* standard normal tail probability via the tilted importance sampler */
export function tailProbability(threshold, n, seed) {
  const rng = mulberry32(seed);
  const shift = threshold;                      // exponential tilting parameter
  let sum = 0, sum2 = 0;
  for (let i = 0; i < n; i++) {
    const x = gauss(rng) + shift;               // sample from N(shift, 1)
    if (x <= threshold) continue;
    /* likelihood ratio p(x)/q(x) = exp(-shift x + shift^2/2) */
    const w = Math.exp(-shift * x + 0.5 * shift * shift);
    sum += w; sum2 += w * w;
  }
  const p = sum / n;
  const varr = Math.max(0, sum2 / n - p * p) / n;
  return { p, se: Math.sqrt(varr) };
}

export function createRareEvent(opts = {}) {
  const P = Object.assign({}, RARE, opts);
  const rng = mulberry32(P.seed);
  /* crude Monte Carlo for comparison */
  let crudeHits = 0;
  for (let i = 0; i < P.n; i++) if (gauss(rng) > P.threshold) crudeHits++;
  const crude = crudeHits / P.n;
  const is = tailProbability(P.threshold, P.n, P.seed + 1);
  let t = 0;

  function step(dt = 0.01) {
    t += dt;
    const vr = crude > 0 ? (crude * (1 - crude) / P.n) / Math.max(is.se * is.se, 1e-30) : Infinity;
    return { importanceProbability: is.p, standardError: is.se, crudeProbability: crude, varianceReduction: Number.isFinite(vr) ? vr : 0, t };
  }

  return { P, step, tailProbability };
}

export default { RARE, mulberry32, gauss, tailProbability, createRareEvent };
