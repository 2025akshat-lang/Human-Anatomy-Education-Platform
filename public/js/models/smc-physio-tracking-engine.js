/* Human Atlas — bootstrap particle filter (educational only).

   Sequential Monte Carlo with N = 128 particles, systematic resampling when
   ESS < N/2, tracking a hidden physiological state from noisy observations.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const SMC = { N: 128, seed: 12345, sigmaProc: 0.1, sigmaObs: 0.3, trueState: 0.5 };

export function createParticleFilter(opts = {}) {
  const P = Object.assign({}, SMC, opts);
  const rng = mulberry32(P.seed);
  const x = new Float64Array(P.N), w = new Float64Array(P.N).fill(1 / P.N);
  for (let i = 0; i < P.N; i++) x[i] = P.trueState + 0.2 * gauss(rng);
  let t = 0, resamples = 0, hidden = P.trueState;

  function systematic() {
    const u = rng() / P.N;
    let c = w[0], idx = 0;
    const out = new Float64Array(P.N);
    for (let i = 0; i < P.N; i++) {
      const target = u + i / P.N;
      while (target > c && idx < P.N - 1) { idx++; c += w[idx]; }
      out[i] = x[idx];
    }
    x.set(out);
    w.fill(1 / P.N);
  }

  function step(dt = 0.01) {
    t += dt;
    /* hidden state drifts (Ornstein–Uhlenbeck) */
    hidden += dt * (-hidden / 2) + Math.sqrt(dt) * P.sigmaProc * gauss(rng);
    const obs = hidden + P.sigmaObs * gauss(rng);
    /* predict + weight */
    let ess = 0;
    for (let i = 0; i < P.N; i++) {
      x[i] += dt * (-x[i] / 2) + Math.sqrt(dt) * P.sigmaProc * gauss(rng);
      w[i] *= Math.exp(-0.5 * Math.pow((obs - x[i]) / P.sigmaObs, 2));
    }
    let sw = 0;
    for (let i = 0; i < P.N; i++) sw += w[i];
    if (sw <= 0 || !Number.isFinite(sw)) { w.fill(1 / P.N); sw = 1; }
    for (let i = 0; i < P.N; i++) { w[i] /= sw; ess += w[i] * w[i]; }
    ess = 1 / Math.max(ess, 1e-12);
    if (ess < P.N / 2) { systematic(); resamples++; }
    let mean = 0;
    for (let i = 0; i < P.N; i++) mean += w[i] * x[i];
    return { estimate: mean, observation: obs, hidden, ess, resamples, t };
  }

  return { P, x, w, step };
}

export default { SMC, mulberry32, gauss, createParticleFilter };
