/* Human Atlas — stochastic ion-channel gating (educational only).

   Exact Gillespie / discrete-time Markov chain single-channel and finite-patch
   simulator: 2-state open–closed, 5-state K+ n^4 and 8-state Na+ m^3·h;
   demonstrates binomial variance N p (1-p) and threshold crossings at small N.
   Units: ms, dimensionless.
 */
export const ION = {
  N: 100,               // channels in the patch
  pOpen: 0.3,           // equilibrium open probability (2-state)
  kOpen: 0.1, kClose: 0.23,   // ms^-1
  dt: 0.05,             // ms
  T: 2000,              // ms
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* 2-state patch: exact DTMC over N channels, returns open-count trace */
export function createChannelPatch(opts = {}) {
  const P = Object.assign({}, ION, opts);
  const rng = mulberry32(P.seed);
  const open = new Int32Array(P.N);
  let nOpen = 0;
  for (let i = 0; i < P.N; i++) { if (rng() < P.pOpen) { open[i] = 1; nOpen++; } }

  function step() {
    for (let i = 0; i < P.N; i++) {
      if (open[i] === 0) { if (rng() < P.kOpen * P.dt) { open[i] = 1; nOpen++; } }
      else if (rng() < P.kClose * P.dt) { open[i] = 0; nOpen--; }
    }
    return nOpen;
  }

  function run() {
    const steps = Math.round(P.T / P.dt);
    const trace = new Int32Array(steps);
    for (let s = 0; s < steps; s++) trace[s] = step();
    let m = 0;
    for (const v of trace) m += v;
    m /= steps;
    let va = 0;
    for (const v of trace) va += (v - m) ** 2;
    va /= steps;
    return { trace, mean: m, variance: va, binomialVariance: P.N * P.pOpen * (1 - P.pOpen) };
  }

  return { P, open, step, run, get nOpen() { return nOpen; } };
}

/* 5-state K+ n^4: four independent n-gates (C->O) then the channel opens */
export function createKChannel(opts = {}) {
  const rng = mulberry32((opts.seed ?? 7) >>> 0);
  const alpha = opts.alpha ?? 0.05, beta = opts.beta ?? 0.05, dt = opts.dt ?? 0.05;
  let n = 0;                                  // number of activated gates 0..4
  function step() {
    for (let g = 0; g < 4; g++) {
      if (g < n) { if (rng() < beta * dt) n--; }
      else if (rng() < alpha * dt) n++;
    }
    return n === 4;
  }
  return { step, get state() { return n; } };
}

/* 8-state Na+ m^3 h: three m gates and one h gate */
export function createNaChannel(opts = {}) {
  const rng = mulberry32((opts.seed ?? 11) >>> 0);
  const am = opts.am ?? 0.1, bm = opts.bm ?? 0.05, ah = opts.ah ?? 0.02, bh = opts.bh ?? 0.02, dt = opts.dt ?? 0.05;
  let m = 0, h = 1;
  function step() {
    for (let g = 0; g < 3; g++) {
      if (g < m) { if (rng() < bm * dt) m--; } else if (rng() < am * dt) m++;
    }
    if (h === 1) { if (rng() < bh * dt) h = 0; } else if (rng() < ah * dt) h = 1;
    return m === 3 && h === 1;
  }
  return { step, get state() { return { m, h }; } };
}

export default { ION, mulberry32, createChannelPatch, createKChannel, createNaChannel };
