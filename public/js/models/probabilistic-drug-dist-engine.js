/* Human Atlas — population variability Monte Carlo (educational only).

   Samples log-normal volume of distribution (V_d) and clearance (CL) across N
   virtual subjects and reports percentile concentration–time bands
   (5th / 50th / 95th) for a conceptual inert tracer.  No dosing guidance.
   Units: L, L/h, mg/L, h.
 */
export const POPPK = {
  N: 300,
  dose: 100,             // mg conceptual tracer bolus
  Vd_median: 40, Vd_cv: 0.25,     // L
  CL_median: 4.0, CL_cv: 0.30,    // L/h
  times: [0.5, 1, 2, 4, 8, 12, 24],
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

export function lognormal(median, cv, rng) {
  const sigma = Math.sqrt(Math.log(1 + cv * cv));
  const mu = Math.log(median) - 0.5 * sigma * sigma;
  return Math.exp(mu + sigma * gauss(rng));
}

export function createPopPK(opts = {}) {
  const P = Object.assign({}, POPPK, opts);
  const rng = mulberry32(P.seed);
  const Vd = new Float32Array(P.N), CL = new Float32Array(P.N);
  for (let i = 0; i < P.N; i++) {
    Vd[i] = lognormal(P.Vd_median, P.Vd_cv, rng);
    CL[i] = lognormal(P.CL_median, P.CL_cv, rng);
  }
  function bands() {
    const out = [];
    for (const t of P.times) {
      const C = new Float32Array(P.N);
      for (let i = 0; i < P.N; i++) C[i] = (P.dose / Vd[i]) * Math.exp(-CL[i] / Vd[i] * t);
      const sorted = Float32Array.from(C).sort();
      out.push({ t, p05: sorted[Math.floor(0.05 * P.N)], p50: sorted[Math.floor(0.5 * P.N)], p95: sorted[Math.floor(0.95 * P.N)] });
    }
    return out;
  }
  return { P, Vd, CL, bands };
}

export default { POPPK, mulberry32, gauss, lognormal, createPopPK };
