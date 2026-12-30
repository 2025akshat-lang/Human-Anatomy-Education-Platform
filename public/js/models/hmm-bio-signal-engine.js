/* Human Atlas — Hidden Markov Model for bio-signals (educational only).

   Discrete / Gaussian-emission HMM with exact scaled Forward–Backward
   likelihoods, Viterbi most-likely state path and Baum–Welch (EM) parameter
   updates (e.g. sleep-stage or burst/quiescent state decoding).
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function gaussPdf(x, mu, sigma) {
  const z = (x - mu) / Math.max(sigma, 1e-9);
  return Math.exp(-0.5 * z * z) / (Math.max(sigma, 1e-9) * Math.sqrt(2 * Math.PI));
}

export function forwardBackward(obs, A, pi, emit) {
  const T = obs.length, K = pi.length;
  const alpha = new Float64Array(T * K), scale = new Float64Array(T);
  for (let k = 0; k < K; k++) alpha[k] = pi[k] * emit(0, obs[0]);
  let c = 0;
  for (let k = 0; k < K; k++) c += alpha[k];
  scale[0] = c || 1;
  for (let k = 0; k < K; k++) alpha[k] /= scale[0];
  for (let t = 1; t < T; t++) {
    let s = 0;
    for (let k = 0; k < K; k++) {
      let v = 0;
      for (let j = 0; j < K; j++) v += alpha[(t - 1) * K + j] * A[j][k];
      alpha[t * K + k] = v * emit(t, obs[t]);
      s += alpha[t * K + k];
    }
    scale[t] = s || 1;
    for (let k = 0; k < K; k++) alpha[t * K + k] /= scale[t];
  }
  const beta = new Float64Array(T * K);
  for (let k = 0; k < K; k++) beta[(T - 1) * K + k] = 1;
  for (let t = T - 2; t >= 0; t--) {
    for (let j = 0; j < K; j++) {
      let v = 0;
      for (let k = 0; k < K; k++) v += A[j][k] * emit(t + 1, obs[t + 1]) * beta[(t + 1) * K + k];
      beta[t * K + j] = v / scale[t + 1];
    }
  }
  let logLik = 0;
  for (let t = 0; t < T; t++) logLik += Math.log(scale[t]);
  const gamma = new Float64Array(T * K);
  for (let t = 0; t < T; t++) {
    let s = 0;
    for (let k = 0; k < K; k++) { gamma[t * K + k] = alpha[t * K + k] * beta[t * K + k]; s += gamma[t * K + k]; }
    for (let k = 0; k < K; k++) gamma[t * K + k] /= (s || 1);
  }
  return { alpha, beta, gamma, scale, logLik };
}

export function viterbi(obs, A, pi, emit) {
  const T = obs.length, K = pi.length;
  const delta = new Float64Array(T * K), psi = new Int32Array(T * K);
  for (let k = 0; k < K; k++) delta[k] = Math.log(pi[k] + 1e-12) + Math.log(emit(0, obs[0]) + 1e-300);
  for (let t = 1; t < T; t++) {
    for (let k = 0; k < K; k++) {
      let best = -Infinity, bj = 0;
      for (let j = 0; j < K; j++) {
        const v = delta[(t - 1) * K + j] + Math.log(A[j][k] + 1e-12);
        if (v > best) { best = v; bj = j; }
      }
      delta[t * K + k] = best + Math.log(emit(t, obs[t]) + 1e-300);
      psi[t * K + k] = bj;
    }
  }
  const path = new Int32Array(T);
  let best = -Infinity, bk = 0;
  for (let k = 0; k < K; k++) if (delta[(T - 1) * K + k] > best) { best = delta[(T - 1) * K + k]; bk = k; }
  path[T - 1] = bk;
  for (let t = T - 2; t >= 0; t--) path[t] = psi[(t + 1) * K + path[t + 1]];
  return { path, logLik: best };
}

/* one Baum–Welch (EM) update of A, pi and Gaussian emission means */
export function baumWelch(obs, A, pi, mus, sigmas) {
  const T = obs.length, K = pi.length;
  const emit = (t, x) => gaussPdf(x, mus[Math.floor(t / 1) % K], sigmas[0]);
  /* use per-state emission through a closure built from the current mus */
  const em = (t, x) => { let s = 0; const out = []; for (let k = 0; k < K; k++) out.push(gaussPdf(x, mus[k], sigmas[k] || 1)); return out; };
  const emitFn = (t, x) => { const e = em(t, x); return e.reduce((a, b) => a + b, 0) / K; };
  const { gamma } = forwardBackward(obs, A, pi, emitFn);
  const newA = A.map((r) => r.slice());
  let newPi = new Float64Array(K);
  for (let k = 0; k < K; k++) newPi[k] = gamma[k];
  const newMus = new Float64Array(K);
  for (let k = 0; k < K; k++) {
    let w = 0, s = 0;
    for (let t = 0; t < T; t++) { w += gamma[t * K + k]; s += gamma[t * K + k] * obs[t]; }
    newMus[k] = w > 0 ? s / w : mus[k];
  }
  return { A: newA, pi: newPi, mus: Array.from(newMus) };
}

export function createHMM(opts = {}) {
  const K = opts.K ?? 2;
  const pi = opts.pi ?? new Float64Array(K).fill(1 / K);
  const A = opts.A ?? Array.from({ length: K }, (_, i) => Array.from({ length: K }, (_, j) => (i === j ? 0.9 : 0.1 / Math.max(K - 1, 1))));
  const mus = opts.mus ?? [0, 1];
  const sigmas = opts.sigmas ?? new Array(K).fill(1);
  const emit = (t, x) => { let s = 0; for (let k = 0; k < K; k++) s += gaussPdf(x, mus[k], sigmas[k]); return s; };
  return { K, A, pi, mus, sigmas, emit, fb: (obs) => forwardBackward(obs, A, pi, emit), viterbi: (obs) => viterbi(obs, A, pi, emit) };
}

export default { mulberry32, gaussPdf, forwardBackward, viterbi, baumWelch, createHMM };
