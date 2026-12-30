/* Human Atlas — compartment pharmacokinetics (educational only — conceptual
   tracer kinetics, zero clinical dosing).

   Stochastic 1-, 2- and 3-compartment mammillary model (central + shallow /
   deep peripheral with k12, k21, k13, k31, k10) computing AUC, terminal
   half-life and mean residence time.  Units: mg/L, h, 1/h.
 */
export const PKCOMP = {
  compartments: 2,
  dose: 100,              // mg conceptual bolus
  V1: 10,                 // L central volume
  k10: 0.15, k12: 0.3, k21: 0.1, k13: 0.05, k31: 0.02,   // 1/h
  noise: 0.0,             // SDE noise intensity (sqrt(dt) Wiener)
  dt: 0.01,               // h
  T: 48,                  // h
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

export function createPKCompartments(opts = {}) {
  const P = Object.assign({}, PKCOMP, opts);
  const rng = mulberry32(P.seed);
  const n = P.compartments;
  const A = new Float64Array(n);
  A[0] = P.dose;
  const trace = [];
  let t = 0, auc = 0, mrtNum = 0;

  function step(dt = P.dt) {
    const sdt = Math.sqrt(dt);
    const d = new Float64Array(n);
    d[0] = -P.k10 * A[0];
    if (n >= 2) { d[0] -= P.k12 * A[0]; d[1] = P.k12 * A[0] - P.k21 * A[1]; }
    if (n >= 3) { d[0] -= P.k13 * A[0]; d[2] = P.k13 * A[0] - P.k31 * A[2]; }
    for (let i = 0; i < n; i++) {
      A[i] = Math.max(0, A[i] + dt * d[i] + P.noise * sdt * gauss(rng));
      if (!Number.isFinite(A[i])) A[i] = 0;
    }
    t += dt;
    const C = A[0] / P.V1;
    auc += C * dt;
    mrtNum += t * C * dt;
    trace.push({ t, C });
    return C;
  }

  function run() {
    const steps = Math.round(P.T / P.dt);
    for (let i = 0; i < steps; i++) step();
    /* terminal half-life from the last decade of the central curve */
    let c1 = 0, t1 = 0, c2 = 0, t2 = 0;
    for (const p of trace) { if (p.t >= P.T * 0.6 && p.C > 1e-6) { if (!t1) { c1 = p.C; t1 = p.t; } c2 = p.C; t2 = p.t; } }
    const kel = t2 > t1 ? -Math.log(Math.max(c2, 1e-12) / c1) / (t2 - t1) : P.k10;
    return { AUC: auc, halfLife: Math.LN2 / Math.max(kel, 1e-9), MRT: mrtNum / Math.max(auc, 1e-12), trace };
  }

  return { P, A, step, run };
}

export default { PKCOMP, mulberry32, gauss, createPKCompartments };
