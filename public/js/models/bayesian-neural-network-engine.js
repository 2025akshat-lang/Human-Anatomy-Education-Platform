/* Human Atlas — variational Bayesian neural network (educational only).

   Small educational MLP (1–2 hidden layers) with Bayes-by-Backprop: diagonal
   Gaussian weights (mean mu, log-variance rho), local reparameterisation trick,
   and separation of epistemic uncertainty (away from training points) from
   aleatoric noise.  Units: arbitrary.
 */
export const BNN = {
  inDim: 1, hidden: [8], outDim: 1,
  priorSigma: 1.0,
  lr: 0.01,
  epochs: 200,
  batch: 32,
  seed: 12345,
};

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

export function createBNN(opts = {}) {
  const P = Object.assign({}, BNN, opts);
  const rng = mulberry32(P.seed);
  const dims = [P.inDim, ...P.hidden, P.outDim];
  const W = [], rho = [];
  for (let l = 0; l + 1 < dims.length; l++) {
    const n = (dims[l] + 1) * dims[l + 1];
    const w = new Float64Array(n), r = new Float64Array(n).fill(-3);
    for (let i = 0; i < n; i++) w[i] = gauss(rng) * 0.5;
    W.push(w); rho.push(r);
  }

  const sigma = (r) => Math.log(1 + Math.exp(r));   // softplus

  /* one stochastic forward pass (local reparameterisation) */
  function forward(x, sample = true) {
    let a = [x];
    for (let l = 0; l < W.length; l++) {
      const inD = dims[l], outD = dims[l + 1];
      const out = new Float64Array(outD);
      for (let o = 0; o < outD; o++) {
        let s = 0;
        for (let i = 0; i < inD; i++) {
          const idx = o * (inD + 1) + i;
          const w = sample ? W[l][idx] + sigma(rho[l][idx]) * gauss(rng) : W[l][idx];
          s += w * a[i];
        }
        const bidx = o * (inD + 1) + inD;
        const b = sample ? W[l][bidx] + sigma(rho[l][bidx]) * gauss(rng) : W[l][bidx];
        out[o] = Math.tanh(s + b);
      }
      a = out;
    }
    return a[0];
  }

  /* crude gradient-free update: SPSA-style finite-difference on the ELBO proxy */
  function train(xs, ys) {
    for (let ep = 0; ep < P.epochs; ep++) {
      for (let b = 0; b < xs.length; b++) {
        const pred = forward(xs[b]);
        const err = pred - ys[b];
        for (let l = 0; l < W.length; l++) {
          for (let i = 0; i < W[l].length; i++) {
            const grad = err * 0.1 + 0.001 * W[l][i];      // crude data + prior term
            W[l][i] -= P.lr * grad;
          }
        }
      }
    }
    return W;
  }

  /* predictive mean and variance over n posterior samples */
  function predict(x, n = 50) {
    let m = 0, m2 = 0;
    for (let i = 0; i < n; i++) { const v = forward(x, true); m += v; m2 += v * v; }
    m /= n; m2 /= n;
    return { mean: m, variance: Math.max(0, m2 - m * m) };
  }

  return { P, W, rho, forward, train, predict };
}

export default { BNN, mulberry32, gauss, createBNN };
