/* Human Atlas — 1D neural operator (educational only).

   A kernel-integral neural operator layer
       (K a)(x) = integral k(x - y; theta) a(y) dy,   k(r) = exp(-|r| / l)
   trained by gradient descent to map an input forcing function a(x) to the
   solution u(x) of the 1D elliptic problem  -u'' = a  (Dirichlet), with a
   small learned linear + bias term.  Units: m.
 */
export const NEUROP = { N: 32, L: 1.0, kernelWidth: 0.15, lr: 0.02, nTrain: 3, seed: 12345 };

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t | Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createNeuralOperator1D(opts = {}) {
  const P = Object.assign({}, NEUROP, opts);
  const N = P.N, dx = P.L / (N - 1);
  const rng = mulberry32(P.seed);
  /* training pairs: input forcing a(x) = sin(m pi x) -> solution u = a / (m pi)^2 */
  const inputs = [], targets = [];
  for (let m = 1; m <= P.nTrain; m++) {
    const a = new Float64Array(N), u = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const x = i * dx;
      a[i] = Math.sin(m * Math.PI * x);
      u[i] = a[i] / Math.pow(m * Math.PI, 2);
    }
    inputs.push(a); targets.push(u);
  }
  /* learned parameters: kernel weight w, bias b, linear skip s */
  let w = 0.5, b = 0.0, s = 0.05;
  const S0 = { t: 0, w, b, s, loss: 0, relError: 1 };
  let S = Object.assign({}, S0);

  function reset() { w = 0.5; b = 0.0; s = 0.05; S = Object.assign({}, S0); }

  /* the kernel matrix and the per-sample kernel integral are fixed (the kernel
     width and the training inputs do not change), so they are precomputed once
     — this keeps every training step O(nTrain * N) instead of O(N^2) */
  const Kmat = new Float64Array(N * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) Kmat[i * N + j] = Math.exp(-Math.abs(i * dx - j * dx) / P.kernelWidth) * dx;
  const accs = inputs.map((a) => {
    const out = new Float64Array(N);
    for (let i = 0; i < N; i++) { let acc = 0; for (let j = 0; j < N; j++) acc += Kmat[i * N + j] * a[j]; out[i] = acc; }
    return out;
  });

  function apply(a) {
    const out = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      let acc = 0;
      for (let j = 0; j < N; j++) acc += Kmat[i * N + j] * a[j];
      out[i] = w * acc + s * a[i] + b;
    }
    return out;
  }

  function step(dt = 0.01) {
    S.t += dt;
    let loss = 0, gw = 0, gb = 0, gs = 0, err = 0;
    const norm = 2 / (N * P.nTrain);
    for (let k = 0; k < P.nTrain; k++) {
      const a = inputs[k], tgt = targets[k], acc = accs[k];
      for (let i = 0; i < N; i++) {
        const pred = w * acc[i] + s * a[i] + b;
        const r = pred - tgt[i];
        loss += r * r / (N * P.nTrain);
        /* gradients through the precomputed kernel integral and the skip term */
        gw += norm * r * acc[i];
        gb += norm * r;
        gs += norm * r * a[i];
        err += Math.abs(r);
      }
    }
    const clip = (v) => Math.max(-1, Math.min(1, v));
    w -= P.lr * clip(gw); b -= P.lr * clip(gb); s -= P.lr * clip(gs);
    if (!Number.isFinite(w)) w = 0.5;
    if (!Number.isFinite(b)) b = 0;
    if (!Number.isFinite(s)) s = 0.05;
    S.w = w; S.b = b; S.s = s; S.loss = loss;
    S.relError = err / (N * P.nTrain);
    return { kernelWeight: w, bias: b, skipWeight: s, loss: S.loss, meanAbsError: S.relError, t: S.t };
  }

  return { P, S, step, reset, apply };
}

export default { NEUROP, mulberry32, createNeuralOperator1D };
