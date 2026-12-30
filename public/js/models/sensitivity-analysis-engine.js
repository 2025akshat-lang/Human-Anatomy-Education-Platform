/* Human Atlas — sensitivity analysis (educational only).

   Local normalised finite-difference sensitivity matrix
   S_ij = (p_j / y_i) dy_i/dp_j  plus global Sobol variance-based first-order
   (S_i) and total-effect (S_Ti) indices via Saltelli quasi-random sampling.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* local normalised sensitivity matrix (model returns an array of outputs) */
export function localSensitivity(model, p, relStep = 1e-4) {
  const y0 = model(p);
  const nOut = y0.length, nP = p.length;
  const S = Array.from({ length: nOut }, () => new Float64Array(nP));
  for (let j = 0; j < nP; j++) {
    const pp = p.slice(); pp[j] = p[j] * (1 + relStep);
    const yp = model(pp);
    for (let i = 0; i < nOut; i++) S[i][j] = (p[j] / (Math.abs(y0[i]) > 1e-12 ? y0[i] : 1e-12)) * (yp[i] - y0[i]) / (p[j] * relStep);
  }
  return { y0, S };
}

/* Saltelli-style Sobol indices over uniform [0,1] parameter space */
export function sobolIndices(model, bounds, n = 256, seed = 12345) {
  const rng = mulberry32(seed);
  const d = bounds.length;
  const A = [], B = [];
  for (let i = 0; i < n; i++) {
    A.push(Array.from({ length: d }, () => rng()));
    B.push(Array.from({ length: d }, () => rng()));
  }
  const fA = new Float64Array(n), fB = new Float64Array(n), fAB = new Float64Array(n * d);
  const toPhys = (u) => u.map((v, j) => bounds[j][0] + v * (bounds[j][1] - bounds[j][0]));
  for (let i = 0; i < n; i++) {
    fA[i] = model(toPhys(A[i]));
    fB[i] = model(toPhys(B[i]));
    for (let j = 0; j < d; j++) {
      const mix = A[i].slice(); mix[j] = B[i][j];
      fAB[i * d + j] = model(toPhys(mix));
    }
  }
  let mean = 0;
  for (let i = 0; i < n; i++) mean += fA[i] + fB[i];
  mean /= 2 * n;
  let V = 0;
  for (let i = 0; i < n; i++) V += (fA[i] - mean) ** 2 + (fB[i] - mean) ** 2;
  V /= 2 * n;
  const S1 = new Float64Array(d), ST = new Float64Array(d);
  for (let j = 0; j < d; j++) {
    let s1 = 0, st = 0;
    for (let i = 0; i < n; i++) {
      s1 += fB[i] * (fAB[i * d + j] - fA[i]);
      st += (fA[i] - fAB[i * d + j]) ** 2;
    }
    S1[j] = s1 / (n * Math.max(V, 1e-30));
    ST[j] = st / (2 * n * Math.max(V, 1e-30));
  }
  return { S1, ST, mean, variance: V };
}

export default { mulberry32, localSensitivity, sobolIndices };
