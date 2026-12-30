/* Human Atlas — Monte Carlo microvessel particle tracking (educational only).

   Tracer particles advected through a parabolic / blunted velocity profile with
   radial shear-induced dispersion; estimates the transit-time distribution
   (TTD) mean and variance.  Units: m, s, m/s.
 */
export const MCBLOOD = {
  N: 2000,              // tracer particles
  R: 4.0e-6,            // m vessel radius (capillary ~8 um)
  L: 5.0e-4,            // m vessel length
  Umax: 1.0e-3,         // m/s centreline velocity
  blunting: 0.0,        // 0 = Poiseuille parabola, >0 blunts the profile
  Dshear: 2.0e-11,      // m^2/s shear-induced radial dispersion
  dt: 1.0e-4,           // s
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

export function velocityProfile(r, p = MCBLOOD) {
  const x = Math.min(1, Math.abs(r) / p.R);
  const parabolic = 1 - x * x;
  return p.Umax * ((1 - p.blunting) * parabolic + p.blunting);
}

export function createMCBloodFlow(opts = {}) {
  const P = Object.assign({}, MCBLOOD, opts);
  const rng = mulberry32(P.seed);
  const r = new Float32Array(P.N), x = new Float32Array(P.N);
  for (let i = 0; i < P.N; i++) { r[i] = P.R * Math.sqrt(rng()); x[i] = 0; }

  function run() {
    const ttd = new Float32Array(P.N).fill(-1);
    let alive = P.N, guard = 0;
    while (alive > 0 && guard < 2e6) {
      guard++;
      for (let i = 0; i < P.N; i++) {
        if (ttd[i] >= 0) continue;
        const u = velocityProfile(r[i], P);
        x[i] += u * P.dt;
        r[i] += gauss(rng) * Math.sqrt(2 * P.Dshear * P.dt);
        if (r[i] > P.R) r[i] = P.R - Math.abs(r[i] - P.R);
        if (r[i] < -P.R) r[i] = -P.R + Math.abs(r[i] + P.R);
        if (x[i] >= P.L) { ttd[i] = x[i] / Math.max(u, 1e-12); alive--; }
      }
    }
    let mean = 0, va = 0;
    for (let i = 0; i < P.N; i++) if (ttd[i] >= 0) mean += ttd[i];
    mean /= P.N;
    for (let i = 0; i < P.N; i++) if (ttd[i] >= 0) va += (ttd[i] - mean) ** 2;
    return { ttd, mean, variance: va / P.N };
  }

  return { P, r, x, run };
}

export default { MCBLOOD, mulberry32, gauss, velocityProfile, createMCBloodFlow };
