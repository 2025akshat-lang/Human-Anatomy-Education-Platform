/* Human Atlas — fractional-order neuron (educational only).

   Caputo fractional-order FitzHugh–Nagumo / leaky integrator
       D_t^alpha V,  0.5 <= alpha <= 1
   using short-memory Grünwald–Letnikov weights, capturing power-law
   spike-frequency adaptation.
 */
export const FRAC = { alpha: 0.8, memory: 200, dt: 0.005, a: 0.7, b: 0.8, eps: 0.08, I: 0.5 };

export function glWeights(alpha, M) {
  const w = new Float64Array(M + 1);
  w[0] = 1;
  for (let j = 1; j <= M; j++) w[j] = w[j - 1] * (1 - (alpha + 1) / j);
  return w;
}

export function createFractionalNeuron(opts = {}) {
  const P = Object.assign({}, FRAC, opts);
  const M = P.memory;
  const w = glWeights(P.alpha, M);
  const histV = new Float64Array(M + 1), histW = new Float64Array(M + 1);
  let v = -1.0, u = -0.5, t = 0;
  const S = { t: 0, v, u, spikeCount: 0 };
  let lastSpike = -1e9;

  function step(dt = P.dt) {
    t += dt; S.t = t;
    /* Grünwald–Letnikov memory sum for the Caputo derivative */
    let sumV = 0, sumW = 0;
    for (let j = 1; j <= M; j++) { sumV += w[j] * histV[j]; sumW += w[j] * histW[j]; }
    const rhsV = v - v ** 3 / 3 - u + P.I;
    const rhsW = P.eps * (v + P.a - P.b * u);
    const vNew = Math.pow(dt, P.alpha) * rhsV - sumV;
    const uNew = Math.pow(dt, P.alpha) * rhsW - sumW;
    /* shift the memory ring */
    for (let j = M; j > 1; j--) { histV[j] = histV[j - 1]; histW[j] = histW[j - 1]; }
    histV[1] = v; histW[1] = u;
    v = Number.isFinite(vNew) ? vNew : -1.0;
    u = Number.isFinite(uNew) ? uNew : -0.5;
    if (v > 1 && t - lastSpike > 20) { lastSpike = t; S.spikeCount++; }
    return { v, u, spikeCount: S.spikeCount, alpha: P.alpha, t };
  }

  return { P, S, step, glWeights: (a, m) => glWeights(a, m) };
}

export default { FRAC, glWeights, createFractionalNeuron };
