/* Human Atlas — Gaussian Process surrogate (educational only).

   Exact GP regression with a squared-exponential / Matern-5/2 kernel:
   Cholesky solve with a jitter guard, predictive mean and epistemic standard
   deviation band.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const GP = { lengthScale: 0.4, sigmaF: 1.0, sigmaN: 0.05, jitter: 1e-8, kernel: 'se' };

export function kernelSE(a, b, l) { return Math.exp(-0.5 * Math.pow(a - b, 2) / (l * l)); }
export function kernelMatern52(a, b, l) {
  const r = Math.abs(a - b) / l;
  return (1 + Math.sqrt(5) * r + 5 * r * r / 3) * Math.exp(-Math.sqrt(5) * r);
}

/* Cholesky factorisation of a symmetric positive-definite matrix */
export function cholesky(A) {
  const n = A.length;
  const L = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j];
    for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    if (i === j) L[i][j] = Math.sqrt(Math.max(s, 1e-14));
    else L[i][j] = s / Math.max(L[j][j], 1e-14);
  }
  return L;
}
export function cholSolve(L, b) {
  const n = b.length;
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * y[k]; y[i] = s / Math.max(L[i][i], 1e-14); }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / Math.max(L[i][i], 1e-14); }
  return x;
}

export function createGP(opts = {}) {
  const P = Object.assign({}, GP, opts);
  const kern = P.kernel === 'matern52' ? kernelMatern52 : kernelSE;
  /* training data: a smooth 1D function */
  const xs = [], ys = [];
  for (let i = 0; i < 12; i++) { const x = i / 11; xs.push(x); ys.push(Math.sin(2 * Math.PI * x) + 0.02 * (i % 3 - 1)); }

  const K = Array.from({ length: xs.length }, (_, i) => Array.from({ length: xs.length }, (_, j) => P.sigmaF * P.sigmaF * kern(xs[i], xs[j], P.lengthScale) + (i === j ? P.sigmaN * P.sigmaN + P.jitter : 0)));
  const L = cholesky(K);
  const alpha = cholSolve(L, Float64Array.from(ys));
  let lastX = 0.5;

  function predict(x) {
    let mean = 0;
    const k = new Float64Array(xs.length);
    for (let i = 0; i < xs.length; i++) { k[i] = P.sigmaF * P.sigmaF * kern(x, xs[i], P.lengthScale); mean += k[i] * alpha[i]; }
    const v = cholSolve(L, k);
    let varq = P.sigmaF * P.sigmaF - k.reduce((s, kv, i) => s + kv * v[i], 0);
    return { mean, sd: Math.sqrt(Math.max(varq, 1e-12)) };
  }

  function step(dt = 0.01) {
    lastX = Math.min(1, lastX + 0.05);
    const r = predict(lastX);
    return { x: lastX, mean: r.mean, sd: r.sd, upper: r.mean + 2 * r.sd, lower: r.mean - 2 * r.sd };
  }

  return { P, step, predict, xs, ys, L };
}

export default { GP, kernelSE, kernelMatern52, cholesky, cholSolve, createGP };
