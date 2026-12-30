/* Human Atlas — error propagation (educational only).

   Dual-mode uncertainty and rounding analyzer: first-order Jacobian covariance
   propagation  Sigma_y = J Sigma_x J^T  paired with a seeded Monte Carlo
   ensemble, plus IEEE-754 cancellation / conditioning diagnostics.
 */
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

/* first-order Jacobian propagation: Sigma_y = J Sigma_x J^T */
export function propagate(model, x, sigmaX) {
  const y0 = model(x);
  const nOut = y0.length, nIn = x.length;
  const J = Array.from({ length: nOut }, () => new Float64Array(nIn));
  for (let j = 0; j < nIn; j++) {
    const xp = x.slice(); xp[j] += 1e-6 * Math.max(1, Math.abs(x[j]));
    const yp = model(xp);
    for (let i = 0; i < nOut; i++) J[i][j] = (yp[i] - y0[i]) / (1e-6 * Math.max(1, Math.abs(x[j])));
  }
  const Sy = Array.from({ length: nOut }, () => new Float64Array(nOut));
  for (let a = 0; a < nOut; a++) for (let b = 0; b < nOut; b++) {
    let s = 0;
    for (let j = 0; j < nIn; j++) s += J[a][j] * J[b][j] * sigmaX[j] * sigmaX[j];
    Sy[a][b] = s;
  }
  const sd = Array.from({ length: nOut }, (_, i) => Math.sqrt(Math.max(0, Sy[i][i])));
  return { y0, J, covariance: Sy, sd };
}

/* seeded Monte Carlo ensemble bounds */
export function monteCarloBounds(model, x, sigmaX, n = 2000, seed = 12345) {
  const rng = mulberry32(seed);
  const out = [];
  for (let k = 0; k < n; k++) {
    const xs = x.map((v, j) => v + sigmaX[j] * gauss(rng));
    out.push(model(xs));
  }
  const nOut = out[0].length;
  const mean = new Array(nOut).fill(0), lo = new Array(nOut).fill(Infinity), hi = new Array(nOut).fill(-Infinity);
  for (const y of out) for (let i = 0; i < nOut; i++) { mean[i] += y[i] / n; lo[i] = Math.min(lo[i], y[i]); hi[i] = Math.max(hi[i], y[i]); }
  return { mean, lo, hi, n };
}

/* floating-point diagnostics: catastrophic cancellation in a subtraction */
export function cancellationTest(a, b) {
  const direct = a - b;
  const exact = (a * (1 - b / a));
  return { direct, relativeError: Math.abs(direct - exact) / Math.max(Math.abs(exact), 1e-30), eps: Number.EPSILON };
}

export default { mulberry32, gauss, propagate, monteCarloBounds, cancellationTest };
