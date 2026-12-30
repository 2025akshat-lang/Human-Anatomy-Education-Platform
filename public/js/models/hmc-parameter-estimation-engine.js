/* Human Atlas — Hamiltonian Monte Carlo (educational only).

   Symplectic leapfrog HMC conserving the Hamiltonian
       H = U(q) + 0.5 p^T M^-1 p
   up to O(eps^2) with a Metropolis accept/reject step.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const HMC = { eps: 0.05, L: 20, nSteps: 200, dim: 2, seed: 12345, truth: [1.0, -0.5] };

export function createHMC(opts = {}) {
  const P = Object.assign({}, HMC, opts);
  const rng = mulberry32(P.seed);
  const d = P.dim;
  let q = Float64Array.from(P.truth.map((v) => v + 0.5));
  const U = (x) => { let s = 0; for (let i = 0; i < d; i++) s += 0.5 * Math.pow(x[i] - P.truth[i], 2); return s; };
  const grad = (x) => { const g = new Float64Array(d); for (let i = 0; i < d; i++) g[i] = x[i] - P.truth[i]; return g; };
  let accepted = 0, iter = 0, lastH = 0, lastH0 = 0;

  function step() {
    iter++;
    const p0 = Array.from({ length: d }, () => gauss(rng));
    const q0 = Float64Array.from(q);
    const H0 = U(q0) + 0.5 * p0.reduce((s, v) => s + v * v, 0);
    const p = p0.slice();
    const qp = Float64Array.from(q0);
    let g = grad(qp);
    /* leapfrog: half momentum kick, full drift, half kick */
    for (let l = 0; l < P.L; l++) {
      for (let i = 0; i < d; i++) p[i] -= 0.5 * P.eps * g[i];
      for (let i = 0; i < d; i++) qp[i] += P.eps * p[i];
      g = grad(qp);
      for (let i = 0; i < d; i++) p[i] -= 0.5 * P.eps * g[i];
    }
    const H1 = U(qp) + 0.5 * p.reduce((s, v) => s + v * v, 0);
    lastH0 = H0; lastH = H1;
    if (Math.log(Math.max(rng(), 1e-12)) < H0 - H1) { q = qp; accepted++; }
    return { q0: q[0], q1: q[1], energyError: Math.abs(H1 - H0), acceptance: accepted / iter, iter };
  }

  return { P, step, get q() { return q; }, get acceptance() { return accepted / Math.max(iter, 1); }, get lastH() { return lastH; }, get lastH0() { return lastH0; } };
}

export default { HMC, mulberry32, gauss, createHMC };
