/* Human Atlas — stochastic STDP plasticity (educational only).

   Stochastic spike-timing-dependent plasticity plus discrete bistable
   CaMKII-like synaptic weight transitions (weak <-> strong) driven by pre/post
   Poisson spike trains with conduction jitter.  Units: ms, dimensionless.
 */
export const STDP = {
  preRate: 10, postRate: 10,      // Hz
  tauPlus: 20, tauMinus: 20,      // ms
  Aplus: 0.01, Aminus: 0.012,
  jitter: 2,                      // ms conduction jitter
  wMax: 1, wMin: 0,
  bistableProb: 0.002,            // per-pair CaMKII switch probability
  T: 10000,                       // ms
  dt: 0.5,                        // ms
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function stdpKernel(dt, p = STDP) {
  return dt > 0 ? p.Aplus * Math.exp(-dt / p.tauPlus) : -p.Aminus * Math.exp(dt / p.tauMinus);
}

export function createSTDP(opts = {}) {
  const P = Object.assign({}, STDP, opts);
  const rng = mulberry32(P.seed);
  let w = 0.5, t = 0;
  const pre = [], post = [];

  function step(dt = P.dt) {
    if (rng() < P.preRate / 1000 * dt) pre.push(t + (rng() - 0.5) * P.jitter);
    if (rng() < P.postRate / 1000 * dt) post.push(t + (rng() - 0.5) * P.jitter);
    while (pre.length > 40) pre.shift();
    while (post.length > 40) post.shift();
    /* pairwise STDP update on the newest events */
    if (pre.length && post.length && rng() < 0.2) {
      const a = pre[pre.length - 1], b = post[post.length - 1];
      w += stdpKernel(b - a, P) * 0.5;
    }
    /* discrete bistable CaMKII transition */
    if (rng() < P.bistableProb) w = w > 0.5 ? 1 : 0;
    w = Math.max(P.wMin, Math.min(P.wMax, w));
    t += dt;
    return w;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) step();
    return { w, preSpikes: pre.length, postSpikes: post.length };
  }

  return { P, step, run, get w() { return w; } };
}

export default { STDP, stdpKernel, mulberry32, createSTDP };
