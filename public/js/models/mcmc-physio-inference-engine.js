/* Human Atlas — adaptive Metropolis MCMC (educational only).

   Haario adaptive-covariance Metropolis sampler over a 2-parameter synthetic
   physiological posterior, tracking the chain trace, acceptance ratio, split
   R-hat diagnostic and effective sample size (ESS).
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const MCMC_P = { nSamples: 3000, burnIn: 500, dim: 2, seed: 12345, truth: [2.5, 1.0] };

export function createAdaptiveMCMC(opts = {}) {
  const P = Object.assign({}, MCMC_P, opts);
  const rng = mulberry32(P.seed);
  const d = P.dim;
  let theta = Float64Array.from(P.truth.map((v) => v * 1.2));
  /* isotropic Gaussian target centred on the truth (synthetic posterior) */
  const logPost = (x) => { let s = 0; for (let i = 0; i < d; i++) s -= 0.5 * Math.pow((x[i] - P.truth[i]) / (0.2 * P.truth[i]), 2); return s; };
  let lp = logPost(theta);
  const chain = [];
  const cov = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => (i === j ? 0.05 : 0)));
  let accepted = 0, iter = 0;

  function step() {
    iter++;
    /* propose with the adaptive covariance (Haario) */
    const z = Array.from({ length: d }, () => gauss(rng));
    const prop = Float64Array.from(theta);
    for (let i = 0; i < d; i++) { let s = 0; for (let j = 0; j < d; j++) s += Math.sqrt(Math.max(cov[i][i], 1e-9)) * (i === j ? z[j] : 0) + cov[i][j] * z[j] * 0.5; prop[i] += s; }
    const lpP = logPost(prop);
    if (Math.log(Math.max(rng(), 1e-12)) < lpP - lp) { theta = prop; lp = lpP; accepted++; }
    chain.push(Float64Array.from(theta));
    /* adapt the covariance every 50 iterations */
    if (iter % 50 === 0 && chain.length > 60) {
      for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) {
        let m1 = 0, m2 = 0, c = 0;
        for (const c2 of chain) { m1 += c2[i]; m2 += c2[j]; c++; }
        m1 /= c; m2 /= c;
        let v = 0;
        for (const c2 of chain) v += (c2[i] - m1) * (c2[j] - m2);
        cov[i][j] = 0.3 * v / Math.max(c - 1, 1) + (i === j ? 1e-4 : 0);
      }
    }
    return { theta0: theta[0], theta1: theta[1], acceptance: accepted / iter, iter };
  }

  /* split R-hat across the two halves of the chain */
  function splitRhat() {
    const n = chain.length;
    if (n < 20) return NaN;
    const h = Math.floor(n / 2);
    const means = [0, 1].map((k) => { let s = 0; for (let i = k * h; i < (k + 1) * h; i++) s += chain[i][0]; return s / h; });
    const vars = [0, 1].map((k) => { let s = 0; for (let i = k * h; i < (k + 1) * h; i++) s += Math.pow(chain[i][0] - means[k], 2); return s / (h - 1); });
    const W = (vars[0] + vars[1]) / 2;
    const B = h * Math.pow(means[0] - means[1], 2);
    const varHat = ((h - 1) / h) * W + B / h;
    return Math.sqrt(varHat / Math.max(W, 1e-12));
  }

  function ess() {
    const n = chain.length;
    if (n < 20) return 0;
    const x = chain.map((c) => c[0]);
    const m = x.reduce((a, b) => a + b, 0) / n;
    let v = 0;
    for (const xi of x) v += (xi - m) ** 2;
    v /= n;
    let rho = 0;
    for (let lag = 1; lag < 20; lag++) {
      let s = 0;
      for (let i = lag; i < n; i++) s += (x[i] - m) * (x[i - lag] - m);
      rho += (s / (n - lag)) / Math.max(v, 1e-12);
    }
    return n / Math.max(1 + 2 * Math.max(0, rho), 1);
  }

  return { P, step, chain, splitRhat, ess, get acceptance() { return accepted / Math.max(iter, 1); } };
}

export default { MCMC_P, mulberry32, gauss, createAdaptiveMCMC };
