/* Human Atlas — chaotic recurrent neural network (educational only).

   Sparse random recurrent rate network (N = 64):
       tau * dx/dt = -x + g * W * tanh(x)
   which transitions from a quiescent fixed point (g < 1) to high-dimensional
   rate chaos (g > 1).
 */
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const CNN = { N: 64, g: 1.4, tau: 1.0, connectivity: 0.2, seed: 12345, dt: 0.01 };

export function createChaoticNetwork(opts = {}) {
  const P = Object.assign({}, CNN, opts);
  const rng = mulberry32(P.seed);
  const N = P.N;
  /* sparse random connectivity scaled by 1/sqrt(connectivity * N) */
  const W = Array.from({ length: N }, () => new Float64Array(N));
  const scale = 1 / Math.sqrt(P.connectivity * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (rng() < P.connectivity) W[i][j] = (rng() * 2 - 1) * scale;
  const x = new Float64Array(N);
  for (let i = 0; i < N; i++) x[i] = 0.1 * (rng() - 0.5);
  const S = { t: 0, meanRate: 0, variance: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    const nx = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      let s = 0;
      for (let j = 0; j < N; j++) if (W[i][j]) s += W[i][j] * Math.tanh(x[j]);
      nx[i] = x[i] + dt * (-x[i] + P.g * s) / P.tau;
      if (!Number.isFinite(nx[i])) nx[i] = 0;
    }
    x.set(nx);
    let m = 0, v = 0;
    for (let i = 0; i < N; i++) m += x[i];
    m /= N;
    for (let i = 0; i < N; i++) v += (x[i] - m) ** 2;
    S.meanRate = m; S.variance = v / N;
    return { meanRate: m, rateVariance: S.variance, maxRate: Math.max(...x), t: S.t };
  }

  return { P, W, x, S, step };
}

export default { CNN, mulberry32, createChaoticNetwork };
