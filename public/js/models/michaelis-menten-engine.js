/* Human Atlas — Michaelis–Menten kinetics (educational only).

   Reversible and irreversible hyperbolic rate-law evaluator with a nonlinear
   Gauss–Newton parameter estimation of (V_max, K_m) from noisy synthetic
   initial-velocity data.  Units: mM, mM/s.
 */
export const MM_MODEL = { Vmax: 10, Km: 2, Ki: 0 };

export function rate(S, p = MM_MODEL) {
  return p.Vmax * S / (p.Km + S);
}

/* reversible Haldane form with product inhibition */
export function reversibleRate(S, Pprod, p = MM_MODEL, Keq = 10) {
  return (p.Vmax * (S - Pprod / Keq)) / (p.Km * (1 + Pprod / (p.Km * Keq)) + S);
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* synthetic noisy initial-velocity data set */
export function syntheticData(p = MM_MODEL, n = 12, noise = 0.05, seed = 12345) {
  const rng = mulberry32(seed);
  const data = [];
  for (let i = 0; i < n; i++) {
    const S = 0.1 + i * (10 / n);
    const v = rate(S, p) * (1 + noise * (rng() - 0.5) * 2);
    data.push({ S, v });
  }
  return data;
}

/* nonlinear least squares via Gauss–Newton on (Vmax, Km) */
export function fitMichaelisMenten(data, maxIter = 60) {
  let Vmax = Math.max(...data.map((d) => d.v)) * 1.1;
  let Km = data[Math.floor(data.length / 2)].S;
  for (let it = 0; it < maxIter; it++) {
    let a11 = 0, a12 = 0, a22 = 0, b1 = 0, b2 = 0;
    for (const d of data) {
      const den = Km + d.S;
      const f = Vmax * d.S / den;
      const r = d.v - f;
      const Jv = d.S / den;
      const Jk = -Vmax * d.S / (den * den);
      a11 += Jv * Jv; a12 += Jv * Jk; a22 += Jk * Jk;
      b1 += Jv * r; b2 += Jk * r;
    }
    const det = a11 * a22 - a12 * a12;
    if (Math.abs(det) < 1e-12) break;
    const dV = (b1 * a22 - b2 * a12) / det;
    const dK = (a11 * b2 - a12 * b1) / det;
    Vmax += dV; Km = Math.max(1e-6, Km + dK);
    if (Math.abs(dV) < 1e-9 && Math.abs(dK) < 1e-9) break;
  }
  return { Vmax, Km };
}

export default { MM_MODEL, rate, reversibleRate, syntheticData, fitMichaelisMenten, mulberry32 };
