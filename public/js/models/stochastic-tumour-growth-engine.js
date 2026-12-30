/* Human Atlas — discrete stochastic tumour growth (educational only).

   Birth–death–mutation branching process (b birth, d death, mu driver /
   resistance mutation per division): clonal expansion, stochastic extinction of
   small populations and Luria–Delbrück jackpot mutants.  Educational population
   dynamics only — not clinical.
 */
export const TUMOUR = {
  b: 0.30,             // per-cell division rate (1/day)
  d: 0.10,             // per-cell death rate (1/day)
  mu: 1e-4,            // mutation probability per division
  N0: 5,
  T: 200,              // days
  dt: 0.05,            // day
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createTumourBranching(opts = {}) {
  const P = Object.assign({}, TUMOUR, opts);
  const rng = mulberry32(P.seed);
  const S = { n: P.N0, mutant: 0, t: 0 };

  function step(dt = P.dt) {
    const n = Math.round(S.n);
    let born = 0, died = 0, mut = 0;
    for (let i = 0; i < n; i++) {
      if (rng() < P.b * dt) { born++; if (rng() < P.mu) mut++; }
      if (rng() < P.d * dt) died++;
    }
    S.n = Math.max(0, S.n + born - died);
    S.mutant += mut;
    S.t += dt;
    return S;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) { step(); if (S.n === 0) break; }
    return { finalSize: S.n, mutants: S.mutant, extinct: S.n === 0, t: S.t };
  }

  return { P, S, step, run };
}

/* extinction probability of a single-cell birth–death process */
export function extinctionProbability(p = TUMOUR) {
  return p.d / p.b <= 1 ? p.d / p.b : 1;
}

export default { TUMOUR, mulberry32, createTumourBranching, extinctionProbability };
