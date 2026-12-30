/* Human Atlas — overdamped Langevin / Brownian motion (educational only).

   dx = (F / gamma) dt + sqrt(2 D) dW  with the Einstein relation
   D = k_B T / (6 pi eta r); tracks the ensemble mean-squared displacement
   MSD(t) = 2 d D t against the theoretical slope.  Units: m, s, Pa·s, K.
 */
export const BROWNIAN = {
  dim: 2,
  N: 500,
  D: 1.0e-12,           // m^2/s (or computed from Einstein relation)
  eta: 1.0e-3,          // Pa·s viscosity
  radius: 1.0e-6,       // m particle radius
  T: 310,               // K
  F: 0,                 // N external force
  gamma: 1.0e-9,        // N·s/m drag
  dt: 1.0e-4,           // s
  steps: 500,
  seed: 12345,
};

const KB = 1.380649e-23;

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

export function einsteinD(p = BROWNIAN) {
  return KB * p.T / (6 * Math.PI * p.eta * p.radius);
}

export function createBrownianEnsemble(opts = {}) {
  const P = Object.assign({}, BROWNIAN, opts);
  const D = opts.D ?? einsteinD(P);
  const rng = mulberry32(P.seed);
  const N = P.N, dim = P.dim;
  const pos = new Float64Array(N * dim);
  const msd = new Float64Array(P.steps);
  const sdt = Math.sqrt(P.dt);

  for (let s = 0; s < P.steps; s++) {
    for (let i = 0; i < N; i++) {
      for (let d = 0; d < dim; d++) {
        pos[i * dim + d] += (P.F / P.gamma) * P.dt + Math.sqrt(2 * D) * sdt * gauss(rng);
      }
    }
    let acc = 0;
    for (let i = 0; i < N; i++) {
      let r2 = 0;
      for (let d = 0; d < dim; d++) r2 += pos[i * dim + d] ** 2;
      acc += r2;
    }
    msd[s] = acc / N;
  }

  const theory = (t) => 2 * dim * D * t;
  return { P, D, pos, msd, theory, dt: P.dt };
}

export default { BROWNIAN, einsteinD, mulberry32, gauss, createBrownianEnsemble };
