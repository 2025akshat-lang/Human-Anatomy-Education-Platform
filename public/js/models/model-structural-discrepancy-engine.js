/* Human Atlas — structural model discrepancy and residual autocorrelation (educational only).

   Compares a model prediction m(t) with synthetic observations that contain a
   systematic structural bias delta(t) plus white noise, estimates the
   discrepancy by smoothing the residuals and uses the lag-1 residual
   autocorrelation to separate bias from white noise.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const DISCREP = { biasAmp: 0.3, noise: 0.05, window: 8, seed: 12345, dt: 0.01 };

export function createDiscrepancy(opts = {}) {
  const P = Object.assign({}, DISCREP, opts);
  const rng = mulberry32(P.seed);
  const S0 = { t: 0, residual: 0, discrepancy: 0, lag1: 0, biasFraction: 0, whiteNoiseFraction: 1 };
  let S = Object.assign({}, S0);
  let hist = [];

  function reset() { S = Object.assign({}, S0); hist = []; }

  /* true system vs model prediction */
  const truth = (t) => 1 - Math.exp(-2 * t) + P.biasAmp * Math.sin(3 * t);   // systematic discrepancy
  const model = (t) => 1 - Math.exp(-2 * t);

  function step(dt = 0.01) {
    S.t += dt;
    const y = truth(S.t) + P.noise * gauss(rng);
    const r = y - model(S.t);
    hist.push(r);
    if (hist.length > 200) hist.shift();
    S.residual = r;
    /* smoothed discrepancy estimate over the sliding window */
    const w = hist.slice(-P.window);
    const mean = w.reduce((a, b) => a + b, 0) / w.length;
    S.discrepancy = mean;
    /* lag-1 autocorrelation of the residual series */
    let num = 0, den = 0;
    const m = hist.reduce((a, b) => a + b, 0) / hist.length;
    for (let i = 0; i < hist.length; i++) {
      const d = hist[i] - m;
      den += d * d;
      if (i > 0) num += d * (hist[i - 1] - m);
    }
    S.lag1 = den > 1e-12 ? num / den : 0;
    /* bias vs white-noise split: correlated residuals mean systematic bias */
    S.biasFraction = Math.max(0, Math.min(1, S.lag1));
    S.whiteNoiseFraction = 1 - S.biasFraction;
    if (!Number.isFinite(S.lag1)) S.lag1 = 0;
    return { residual: S.residual, discrepancy: S.discrepancy, lag1Autocorrelation: S.lag1,
      biasFraction: S.biasFraction, whiteNoiseFraction: S.whiteNoiseFraction, t: S.t };
  }

  return { P, S, step, reset };
}

export default { DISCREP, mulberry32, gauss, createDiscrepancy };
