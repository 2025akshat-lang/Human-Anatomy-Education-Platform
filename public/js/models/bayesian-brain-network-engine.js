/* Human Atlas — Bayesian brain effective-connectivity estimation (educational only).

   Sparse precision-matrix (effective connectivity) estimation from synthetic
   multi-region neural time series: ridge / L2-MAP precision with a bootstrap
   posterior edge-inclusion probability over an 8-node toy network.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const BBN = { R: 8, T: 400, lambda: 0.15, nBoot: 24, seed: 12345 };

/* synthetic VAR(1) multi-region series with a sparse coupling matrix */
export function simulateSeries(R, T, seed) {
  const rng = mulberry32(seed);
  const A = Array.from({ length: R }, () => new Float64Array(R));
  for (let i = 0; i < R; i++) {
    A[i][i] = 0.6;
    if (i > 0) A[i][i - 1] = 0.3;
    if (i < R - 1 && rng() < 0.5) A[i][i + 1] = 0.25;
  }
  const X = Array.from({ length: R }, () => new Float64Array(T));
  for (let t = 1; t < T; t++) for (let i = 0; i < R; i++) {
    let s = 0;
    for (let j = 0; j < R; j++) s += A[i][j] * X[j][t - 1];
    X[i][t] = s + 0.2 * gauss(rng);
  }
  return { X, A };
}

/* L2-MAP VAR coefficient estimate = (X X^T + lambda I)^-1 X Y^T */
function ridgeVAR(X, T, R, lambda) {
  const C = Array.from({ length: R }, () => new Float64Array(R));
  for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) {
    let s = 0;
    for (let t = 1; t < T; t++) s += X[i][t - 1] * X[j][t - 1];
    C[i][j] = s / T + (i === j ? lambda : 0);
  }
  /* Gauss–Jordan inverse */
  const Inv = C.map((r) => Float64Array.from(r));
  const n = R;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(Inv[k][i]) > Math.abs(Inv[p][i])) p = k;
    [Inv[i], Inv[p]] = [Inv[p], Inv[i]];
    const d = Inv[i][i] || 1e-12;
    for (let j = 0; j < n; j++) Inv[i][j] /= d;
    for (let k = 0; k < n; k++) if (k !== i) { const f = Inv[k][i]; for (let j = 0; j < n; j++) Inv[k][j] -= f * Inv[i][j]; }
  }
  const B = Array.from({ length: R }, () => new Float64Array(R));
  for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) {
    let s = 0;
    for (let t = 1; t < T; t++) s += X[i][t - 1] * X[j][t];
    B[i][j] = s / T;
  }
  const W = Array.from({ length: R }, () => new Float64Array(R));
  for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) {
    let s = 0;
    for (let k = 0; k < R; k++) s += Inv[i][k] * B[k][j];
    W[i][j] = s;
  }
  return W;
}

export function createBayesianBrainNetwork(opts = {}) {
  const P = Object.assign({}, BBN, opts);
  const { X, A } = simulateSeries(P.R, P.T, P.seed);
  const W = ridgeVAR(X, P.T, P.R, P.lambda);
  const rng = mulberry32(P.seed + 11);
  const inclusion = Array.from({ length: P.R }, () => new Float64Array(P.R));
  for (let b = 0; b < P.nBoot; b++) {
    /* block bootstrap of the series */
    const T = P.T;
    const idx = Array.from({ length: T }, (_, i) => Math.floor(rng() * T));
    const Xb = Array.from({ length: P.R }, (_, i) => Float64Array.from(idx, (q) => X[i][q]));
    const Wb = ridgeVAR(Xb, T, P.R, P.lambda);
    for (let i = 0; i < P.R; i++) for (let j = 0; j < P.R; j++) if (Math.abs(Wb[i][j]) > 0.1) inclusion[i][j] += 1 / P.nBoot;
  }
  function step() {
    /* report the strongest edge + mean inclusion probability */
    let best = 0, bi = 0, bj = 0, sum = 0, cnt = 0;
    for (let i = 0; i < P.R; i++) for (let j = 0; j < P.R; j++) {
      if (i === j) continue;
      sum += inclusion[i][j]; cnt++;
      if (Math.abs(W[i][j]) > best) { best = Math.abs(W[i][j]); bi = i; bj = j; }
    }
    return { strongestEdge: best, edgeFrom: bi, edgeTo: bj, meanInclusion: sum / Math.max(cnt, 1), edgeProbability: inclusion[bi][bj] };
  }
  return { P, W, inclusion, A, step, X };
}

export default { BBN, mulberry32, gauss, simulateSeries, createBayesianBrainNetwork };
