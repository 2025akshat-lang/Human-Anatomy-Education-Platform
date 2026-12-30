/* Human Atlas — Markov cell-state model (educational only).

   Discrete- and continuous-time Markov chain (generator Q with row sums = 0)
   over stem -> progenitor -> differentiated -> senescent states: exact
   uniformisation transient probabilities, stationary distribution pi and mean
   first-passage times.  Units: 1/day.
 */
export const CELL_STATES = ['stem', 'progenitor', 'differentiated', 'senescent'];

export const QDEFAULT = [
  [-0.30, 0.30, 0.0, 0.0],
  [0.0, -0.40, 0.40, 0.0],
  [0.0, 0.0, -0.05, 0.05],
  [0.0, 0.0, 0.0, 0.0],
];

export function uniformize(Q, p0, t, steps = 200) {
  const n = Q.length;
  let lam = 0;
  for (let i = 0; i < n; i++) lam = Math.max(lam, -Q[i][i]);
  lam = Math.max(lam, 1e-12);
  const P = Q.map((row, i) => row.map((v, j) => (i === j ? 1 + v / lam : v / lam)));
  let p = Float64Array.from(p0);
  const e = Math.exp(-lam * t);
  const term = Float64Array.from(p);
  let w = e, acc = new Float64Array(n);
  for (let k = 0; k < n; k++) acc[k] += w * term[k];
  for (let s = 1; s <= steps; s++) {
    const nxt = new Float64Array(n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) nxt[j] += term[i] * P[i][j];
    term.set(nxt);
    w *= lam * t / s;
    for (let k = 0; k < n; k++) acc[k] += w * term[k];
    if (w < 1e-14) break;
  }
  return acc;
}

/* stationary distribution: solve pi Q = 0 with sum pi = 1 (Gauss–Seidel) */
export function stationary(Q) {
  const n = Q.length;
  let pi = new Float64Array(n).fill(1 / n);
  for (let it = 0; it < 2000; it++) {
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let i = 0; i < n; i++) if (i !== j && Q[i][j] > 0) s += pi[i] * Q[i][j];
      const out = -Q[j][j];
      if (out > 1e-12) pi[j] = s / out;
    }
    const tot = pi.reduce((a, b) => a + b, 0);
    for (let j = 0; j < n; j++) pi[j] /= tot;
  }
  return pi;
}

/* mean first-passage time to state `target` from each start state */
export function meanFirstPassage(Q, target) {
  const n = Q.length;
  const m = new Float64Array(n);
  for (let i = 0; i < n; i++) if (i !== target && -Q[i][i] > 1e-12) m[i] = 1 / (-Q[i][i]);
  m[target] = 0;
  return m;
}

export function createCellStateMarkov(opts = {}) {
  const Q = opts.Q ?? QDEFAULT;
  const names = opts.states ?? CELL_STATES;
  const p0 = opts.p0 ?? [1, 0, 0, 0];
  return { Q, names, p0, at: (t) => uniformize(Q, p0, t), stationary: () => stationary(Q),
    firstPassage: (i) => meanFirstPassage(Q, i) };
}

export default { CELL_STATES, QDEFAULT, uniformize, stationary, meanFirstPassage, createCellStateMarkov };
