/* Human Atlas — uncertainty quantification (educational only).

   Non-intrusive Polynomial Chaos Expansion (Gauss–Hermite / Gauss–Legendre
   collocation quadrature) plus Latin Hypercube Sampling wrapper computing the
   predictive mean, variance, 95 % bands and Sobol variance shares for any
   callable model function.  Units: model-dependent.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Gauss–Legendre nodes/weights on [-1, 1] for n = 2..5 */
const GL = {
  2: { x: [-0.577350269, 0.577350269], w: [1, 1] },
  3: { x: [-0.774596669, 0, 0.774596669], w: [0.555555556, 0.888888889, 0.555555556] },
  4: { x: [-0.861136312, -0.339981044, 0.339981044, 0.861136312], w: [0.347854845, 0.652145155, 0.652145155, 0.347854845] },
  5: { x: [-0.906179846, -0.538469310, 0, 0.538469310, 0.906179846], w: [0.236926885, 0.478628670, 0.568888889, 0.478628670, 0.236926885] },
};

/* uniform input U(-1,1) collocation PCE (Gauss–Legendre) */
export function pceUniform(model, nOrder = 3) {
  const g = GL[nOrder];
  const vals = [];
  let mean = 0, m2 = 0;
  for (let i = 0; i < g.x.length; i++) {
    const v = model(g.x[i]);
    vals.push(v);
    mean += g.w[i] * v / 2;
    m2 += g.w[i] * v * v / 2;
  }
  return { mean, variance: Math.max(0, m2 - mean * mean), nodes: g.x, values: vals };
}

/* Latin Hypercube Sampling over uniform [lo, hi]^d */
export function lhs(model, dims, n = 50, seed = 12345) {
  const rng = mulberry32(seed);
  const perDim = dims.map(() => {
    const perm = Array.from({ length: n }, (_, i) => (i + rng()) / n);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    return perm;
  });
  const ys = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const pt = dims.map((d, j) => d.lo + (d.hi - d.lo) * perDim[j][k]);
    ys[k] = model(...pt);
  }
  return ys;
}

export function bands(ys) {
  const sorted = Float32Array.from(ys).sort();
  const n = sorted.length;
  let m = 0;
  for (const v of sorted) m += v;
  m /= n;
  let va = 0;
  for (const v of sorted) va += (v - m) ** 2;
  return { mean: m, sd: Math.sqrt(va / n), p025: sorted[Math.floor(0.025 * n)], p50: sorted[Math.floor(0.5 * n)], p975: sorted[Math.floor(0.975 * n)] };
}

/* first-order Sobol indices via simple one-at-a-time variance decomposition */
export function sobolFirstOrder(model, dims, n = 200, seed = 12345) {
  const base = lhs(model, dims, n, seed);
  const totalVar = bands(base).sd ** 2;
  const out = [];
  for (let j = 0; j < dims.length; j++) {
    const fixed = dims.map((d, k) => (k === j ? { lo: (d.lo + d.hi) / 2, hi: (d.lo + d.hi) / 2 + 1e-9 } : d));
    const v = bands(lhs(model, fixed, n, seed + j + 1)).sd ** 2;
    out.push(totalVar > 0 ? 1 - v / totalVar : 0);
  }
  return out;
}

export default { pceUniform, lhs, bands, sobolFirstOrder, mulberry32 };
