/* Human Atlas — Bayesian parameter estimation (educational only).

   Pure-JS Metropolis–Hastings random-walk MCMC and importance-sampling
   posterior estimator over synthetic physiological observations (e.g.
   Windkessel R, C).  Returns posterior mean, credible intervals, acceptance
   rate and lag-1 autocorrelation.  Units: parameter-dependent.
 */
export const MCMC = {
  nSamples: 4000, burnIn: 1000,
  stepSize: 0.05,
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function gauss(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* Metropolis–Hastings on a user-supplied log-posterior(theta) */
export function metropolis(logPost, init, opts = MCMC, seed) {
  const P = Object.assign({}, MCMC, opts);
  const rng = mulberry32(seed ?? P.seed);
  const d = init.length;
  let theta = Float64Array.from(init);
  let lp = logPost(theta);
  const chain = new Float64Array(P.nSamples * d);
  let accepted = 0;
  for (let i = 0; i < P.nSamples; i++) {
    const cand = Float64Array.from(theta);
    for (let k = 0; k < d; k++) cand[k] += P.stepSize * gauss(rng);
    const lpC = logPost(cand);
    if (Math.log(Math.max(rng(), 1e-12)) < lpC - lp) { theta = cand; lp = lpC; accepted++; }
    for (let k = 0; k < d; k++) chain[i * d + k] = theta[k];
  }
  const post = chain.subarray(P.burnIn * d);
  const n = P.nSamples - P.burnIn;
  const mean = new Float64Array(d), lo = new Float64Array(d), hi = new Float64Array(d);
  for (let k = 0; k < d; k++) {
    const col = [];
    for (let i = 0; i < n; i++) col.push(post[i * d + k]);
    const sorted = col.slice().sort((a, b) => a - b);
    mean[k] = col.reduce((s, v) => s + v, 0) / n;
    lo[k] = sorted[Math.floor(0.025 * n)];
    hi[k] = sorted[Math.floor(0.975 * n)];
  }
  return { chain, mean, ci95: [lo, hi], acceptanceRate: accepted / P.nSamples };
}

/* lag-1 autocorrelation of one chain column */
export function lag1(chain, d = 1, k = 0) {
  const n = Math.floor(chain.length / d);
  let m = 0;
  for (let i = 0; i < n; i++) m += chain[i * d + k];
  m /= n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { const x = chain[i * d + k] - m; den += x * x; if (i > 0) num += x * (chain[(i - 1) * d + k] - m); }
  return num / Math.max(den, 1e-12);
}

/* importance sampling estimate with a Gaussian proposal */
export function importanceSampling(logPost, logProposal, sampler, n = 2000, seed = 12345) {
  const rng = mulberry32(seed);
  let wsum = 0, m = 0;
  const w = new Float64Array(n), theta = [];
  for (let i = 0; i < n; i++) {
    const th = sampler(rng);
    theta.push(th);
    w[i] = Math.exp(logPost(th) - logProposal(th));
    wsum += w[i]; m += w[i] * th[0];
  }
  return { mean: m / Math.max(wsum, 1e-12), ess: Math.pow(wsum, 2) / Math.max(w.reduce((s, v) => s + v * v, 0), 1e-12) };
}

export default { MCMC, mulberry32, gauss, metropolis, lag1, importanceSampling };
