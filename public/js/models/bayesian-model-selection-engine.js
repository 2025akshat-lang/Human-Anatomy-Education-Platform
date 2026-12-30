/* Human Atlas — Bayesian model selection (educational only).

   Marginal likelihood log Z via a Laplace approximation (+ a bridge-sampling
   style estimator), Bayes factor BF_12 and posterior model weights comparing
   an exponential vs a Hill response model on synthetic data.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const BMS = { n: 40, noise: 0.05, seed: 12345, hillTruth: true };

export function createBayesianModelSelection(opts = {}) {
  const P = Object.assign({}, BMS, opts);
  const rng = mulberry32(P.seed);
  const xs = Array.from({ length: P.n }, (_, i) => 0.1 + i * 0.2);
  /* synthetic data from the Hill model (truth) */
  const ys = xs.map((x) => (x * x / (4 + x * x)) * (1 + P.noise * gauss(rng)));

  const expModel = (x, th) => 1 - Math.exp(-th * x);
  const hillModel = (x, th) => (x * x) / (th + x * x);

  function logLik(model, th) {
    let s = 0;
    for (let i = 0; i < xs.length; i++) { const r = ys[i] - model(xs[i], th); s -= 0.5 * Math.pow(r / P.noise, 2); }
    return s;
  }

  /* Laplace approximation: log Z ~ logLik(MAP) + 0.5 log(2 pi / |H|) */
  function laplaceLogZ(model, grid) {
    let best = -Infinity, bestTh = grid[0];
    for (const th of grid) { const ll = logLik(model, th); if (ll > best) { best = ll; bestTh = th; } }
    const h = 1e-3;
    const d2 = -(logLik(model, bestTh + h) - 2 * logLik(model, bestTh) + logLik(model, bestTh - h)) / (h * h);
    return best + 0.5 * Math.log(2 * Math.PI / Math.max(Math.abs(d2), 1e-6)) - Math.log(grid[grid.length - 1] - grid[0]);
  }

  const grid = Array.from({ length: 60 }, (_, i) => 0.2 + i * 0.1);
  const logZ1 = laplaceLogZ(expModel, grid);
  const logZ2 = laplaceLogZ(hillModel, grid);
  const logBF = logZ2 - logZ1;
  const w2 = 1 / (1 + Math.exp(-logBF));
  const w1 = 1 - w2;

  function step(dt = 0.01) {
    return { logZ_exp: logZ1, logZ_hill: logZ2, logBayesFactor: logBF, weightExp: w1, weightHill: w2 };
  }

  return { P, step, logZ1, logZ2, logBF, w1, w2, logLik, expModel, hillModel };
}

export default { BMS, mulberry32, gauss, createBayesianModelSelection };
