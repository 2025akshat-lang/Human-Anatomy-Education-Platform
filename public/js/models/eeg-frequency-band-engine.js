/* Human Atlas — EEG frequency-band oscillator bank (educational only).

   Multi-oscillator damped stochastic resonators generating delta (0.5–4),
   theta (4–8), alpha (8–13), beta (13–30) and gamma (30–80 Hz) time series on
   a 1/f^alpha background.  Units: Hz, uV, s.
 */
export const EEG = {
  bands: [
    { name: 'delta', lo: 0.5, hi: 4, centre: 2.0, amp: 20 },
    { name: 'theta', lo: 4, hi: 8, centre: 6.0, amp: 12 },
    { name: 'alpha', lo: 8, hi: 13, centre: 10.0, amp: 30 },
    { name: 'beta', lo: 13, hi: 30, centre: 20.0, amp: 10 },
    { name: 'gamma', lo: 30, hi: 80, centre: 45.0, amp: 5 },
  ],
  damping: 2.0,        // 1/s resonator damping
  pinkAlpha: 1.0,      // 1/f^alpha background
  noiseAmp: 5.0,       // uV
  fs: 250,             // Hz sampling
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Box–Muller Gaussian with sqrt(dt) Wiener scaling */
export function gauss(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function createEEG(opts = {}) {
  const P = Object.assign({}, EEG, opts);
  const rng = mulberry32(P.seed);
  const dt = 1 / P.fs;
  const osc = P.bands.map((b) => ({ ...b, x: 0, v: 0, phase: rng() * 2 * Math.PI }));
  let pink = 0, t = 0;

  function step() {
    let out = 0;
    for (const o of osc) {
      const w = 2 * Math.PI * o.centre;
      const acc = -w * w * o.x - 2 * P.damping * o.v + P.noiseAmp * Math.sqrt(dt) * gauss(rng);
      o.v += acc * dt;
      o.x += o.v * dt;
      if (!Number.isFinite(o.x)) { o.x = 0; o.v = 0; }
      out += o.amp * o.x / 50;
    }
    /* 1/f^alpha background (simple leaky integrator) */
    pink += (P.noiseAmp * Math.sqrt(dt) * gauss(rng) - pink * P.pinkAlpha) * dt;
    out += pink;
    t += dt;
    return out;
  }

  function series(seconds = 4) {
    const n = Math.round(seconds * P.fs);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = step();
    return out;
  }

  return { P, bands: P.bands, fs: P.fs, step, series };
}

export default { EEG, mulberry32, gauss, createEEG };
