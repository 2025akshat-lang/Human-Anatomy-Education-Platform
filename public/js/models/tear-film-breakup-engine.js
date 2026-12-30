/* Human Atlas — tear film thinning and break-up (educational only).
   Thin-film lubrication + evaporation: dh/dt = -E - (1/r) d/dr(r h^3/(3 mu) dp/dr).
   Units: m, s, Pa·s, m/s. */
export const TEAR = { h0: 3.0e-6, evap: 0.04e-6, mu: 1.3e-3, sigma: 0.04, nr: 32, R: 3.5e-3, dt: 0.01, seed: 12345 };
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function createTearFilm(opts = {}) {
  const P = Object.assign({}, TEAR, opts);
  const rng = mulberry32(P.seed);
  const h = new Float64Array(P.nr).fill(P.h0);
  for (let i = 0; i < P.nr; i++) h[i] *= 1 + 0.01 * (rng() - 0.5);
  let t = 0, BUT = -1;
  const dr = P.R / P.nr;
  function step(dt = P.dt) {
    const hn = Float64Array.from(h);
    for (let i = 1; i < P.nr - 1; i++) {
      /* capillary pressure from the film curvature (thin-film lubrication) */
      const lap = (h[i + 1] - 2 * h[i] + h[i - 1]) / (dr * dr);
      const p = -P.sigma * lap;
      const flux = -Math.pow(Math.max(h[i], 1e-9), 3) / (3 * P.mu) * (p - (-P.sigma * ((h[i + 2] - 2 * h[i + 1] + h[i]) / (dr * dr)))) / dr;
      hn[i] = h[i] + dt * (-P.evap + flux / dr);
      if (!Number.isFinite(hn[i])) hn[i] = h[i];
    }
    h.set(hn); t += dt;
    const hmin = Math.min(...h);
    if (BUT < 0 && hmin < 0.1e-6) BUT = t;
    return { hMin: hmin, hMean: h.reduce((a, b) => a + b, 0) / P.nr, BUT, t };
  }
  return { P, h, step, t: () => t };
}
export default { TEAR, mulberry32, createTearFilm };
