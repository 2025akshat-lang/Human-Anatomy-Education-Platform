/* Human Atlas — random-field tissue property sampler (educational only).

   Log-normal / Beta random-field sampler generating a spatially correlated
   shear modulus mu(x) and fibre dispersion across a tissue line / patch.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const RFT = { nx: 64, correlationLength: 8, muMedian: 5000, cv: 0.25, seed: 12345 };

export function createTissueRandomField(opts = {}) {
  const P = Object.assign({}, RFT, opts);
  const rng = mulberry32(P.seed);
  /* spatially correlated Gaussian field via an exponential covariance filter */
  const white = new Float64Array(P.nx);
  for (let i = 0; i < P.nx; i++) white[i] = gauss(rng);
  const mu = new Float64Array(P.nx);
  const a = Math.exp(-1 / P.correlationLength);
  let acc = 0;
  for (let i = 0; i < P.nx; i++) { acc = a * acc + Math.sqrt(1 - a * a) * white[i]; mu[i] = Math.exp(Math.log(P.muMedian) + P.cv * acc); }
  const dispersion = new Float64Array(P.nx);
  for (let i = 0; i < P.nx; i++) dispersion[i] = 0.1 + 0.1 * (0.5 + 0.5 * Math.tanh(acc));
  let t = 0;

  function step(dt = 0.01) {
    t += dt;
    /* slow field drift */
    for (let i = 0; i < P.nx; i++) mu[i] *= Math.exp(0.0005 * gauss(rng));
    let mean = 0, mn = Infinity, mx = -Infinity;
    for (let i = 0; i < P.nx; i++) { mean += mu[i]; if (mu[i] < mn) mn = mu[i]; if (mu[i] > mx) mx = mu[i]; }
    return { meanMu: mean / P.nx, minMu: mn, maxMu: mx, meanDispersion: dispersion.reduce((s, v) => s + v, 0) / P.nx, t };
  }

  return { P, mu, dispersion, step };
}

export default { RFT, mulberry32, gauss, createTissueRandomField };
