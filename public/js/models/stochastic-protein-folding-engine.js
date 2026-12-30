/* Human Atlas — stochastic protein folding (educational only).

   Two-state (U <-> N) and three-state (U <-> I <-> N) Metropolis Monte Carlo
   folding chain on a Go-like energy landscape: tracks the fraction of native
   contacts Q(t), barrier crossings and the Arrhenius temperature dependence.
   Units: k_B T (reduced), s (MC sweeps).
 */
export const FOLD = {
  states: 3,               // U, I, N
  E: [0, -3, -10],         // reduced energies of U, I, N (k_B T units)
  T: 1.0,                  // reduced temperature
  steps: 20000,
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createFoldingChain(opts = {}) {
  const P = Object.assign({}, FOLD, opts);
  const rng = mulberry32(P.seed);
  const nStates = P.states;
  let s = 0;                                  // start unfolded
  const Qof = (i) => (nStates === 2 ? i / 1 : i / (nStates - 1));
  const trace = new Float32Array(P.steps);
  let crossings = 0, inN = false;

  function step() {
    const cand = Math.min(nStates - 1, Math.max(0, s + (rng() < 0.5 ? 1 : -1)));
    const dE = P.E[cand] - P.E[s];
    if (dE <= 0 || rng() < Math.exp(-dE / P.T)) s = cand;
    return s;
  }

  function run() {
    for (let i = 0; i < P.steps; i++) {
      step();
      trace[i] = Qof(s);
      const nowN = s === nStates - 1;
      if (nowN && !inN) crossings++;
      inN = nowN;
    }
    let qmean = 0;
    for (let i = 0; i < P.steps; i++) qmean += trace[i];
    return { trace, meanQ: qmean / P.steps, crossings, finalQ: Qof(s) };
  }

  return { P, step, run, get state() { return s; } };
}

/* Arrhenius folding rate vs temperature */
export function arrheniusRate(T, barrier = 5, prefactor = 1e6) {
  return prefactor * Math.exp(-barrier / Math.max(T, 1e-6));
}

export default { FOLD, mulberry32, createFoldingChain, arrheniusRate };
