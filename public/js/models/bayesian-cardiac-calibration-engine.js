/* Human Atlas — Bayesian Windkessel / elastance calibration (educational only).

   Synthetic Bayesian calibration of the three textbook cardiac parameters
   (E_max, R_tpr, C_art) against noisy pulse-pressure and LV-volume curves:
   a coarse grid posterior with a Gaussian likelihood and a uniform prior,
   reporting the posterior mean and the 90 % credible spread.  Units: mmHg/mL,
   Pa·s/m^3, m^3/Pa.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

/* forward model: Windkessel pulse pressure + stroke volume proxy */
export function forwardCardiac(p) {
  const { Emax, R_tpr, C_art } = p;
  const SV = 70 * (Emax / 2.5) * (1.0e8 / R_tpr);           // mL
  const pulsePressure = SV / (C_art * 1e6);                  // mmHg (C in m^3/Pa)
  const MAP = 80 + 0.4 * SV;
  return [SV, pulsePressure, MAP];
}

export const BCC = {
  truth: { Emax: 2.5, R_tpr: 1.0e8, C_art: 1.6e-8 },
  grid: { Emax: [1.6, 3.4], R_tpr: [0.7e8, 1.3e8], C_art: [1.1e-8, 2.1e-8] },
  nGrid: 7,
  noise: 0.05,
  seed: 12345,
};

export function createBayesianCardiacCalibration(opts = {}) {
  const P = Object.assign({}, BCC, opts);
  const rng = mulberry32(P.seed);
  const truthObs = forwardCardiac(P.truth).map((v) => v * (1 + P.noise * gauss(rng)));
  const n = P.nGrid;
  const lin = (r, i) => r[0] + (r[1] - r[0]) * i / (n - 1);
  const post = [];
  let logZ = -Infinity;

  function step() {
    post.length = 0;
    logZ = -Infinity;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const p = { Emax: lin(P.grid.Emax, i), R_tpr: lin(P.grid.R_tpr, j), C_art: lin(P.grid.C_art, k) };
      const y = forwardCardiac(p);
      let ll = 0;
      for (let q = 0; q < y.length; q++) {
        const sd = P.noise * Math.max(Math.abs(truthObs[q]), 1e-6);
        ll -= 0.5 * Math.pow((y[q] - truthObs[q]) / sd, 2);
      }
      post.push({ p, logw: ll });
      if (ll > logZ) logZ = ll;
    }
    let wsum = 0;
    for (const e of post) { e.w = Math.exp(e.logw - logZ); wsum += e.w; }
    for (const e of post) e.w /= wsum;
    const mean = { Emax: 0, R_tpr: 0, C_art: 0 };
    for (const e of post) for (const key of Object.keys(mean)) mean[key] += e.w * e.p[key];
    const sd = { Emax: 0, R_tpr: 0, C_art: 0 };
    for (const e of post) for (const key of Object.keys(sd)) sd[key] += e.w * Math.pow(e.p[key] - mean[key], 2);
    for (const key of Object.keys(sd)) sd[key] = Math.sqrt(sd[key]);
    return { Emax: mean.Emax, R_tpr: mean.R_tpr, C_art: mean.C_art, sdEmax: sd.Emax, sdR: sd.R_tpr, sdC: sd.C_art, logZ };
  }

  return { P, post, step, forwardCardiac, truthObs };
}

export default { BCC, mulberry32, gauss, forwardCardiac, createBayesianCardiacCalibration };
