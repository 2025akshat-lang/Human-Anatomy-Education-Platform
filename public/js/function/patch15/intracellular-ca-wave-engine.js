/* Human Atlas — intracellular Ca2+ wave propagation in a cardiomyocyte (educational only).

   2D longitudinal cell: 256 x 64 grid (128 um x 32 um, dx = 0.5 um) with
   discrete Ca release units (CRUs) every 2.0 um longitudinally (4 cells) and
   1.0 um transversely (2 cells). Coupled buffered cytosol + network SR PDEs
   with stochastic CRU firing (Poisson hazard rising with SR load and cytosolic
   Ca) — isolated sparks, macrosparks and full regenerative waves.
   Units: t ms, concentration uM, length um, D um^2/ms.
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const CAW = {
  Nx: 256, Ny: 64, dx: 0.5,
  D_Ca: 0.25, D_SR: 0.06,        // um^2/ms (250 and 60 um^2/s)
  Vmax_up: 0.02, K_up: 0.3, k_leak: 0.00005,
  k_refill: 0.004,
  k_fire: 0.00002, K_load: 400, k_cicr: 0.02, K_cicr: 0.4,
  k_rel: 1.2, dt: 0.05,
  c_rest: 0.1, sr0: 700, nsr0: 700,
  seed: 12345,
};

export function createCaWave(opts = {}) {
  const P = Object.assign({}, CAW, opts);
  const Nx = P.Nx, Ny = P.Ny, dx = P.dx;
  const n = Nx * Ny;
  const dt = opts.dt ?? P.dt;
  const rng = mulberry32(opts.seed ?? P.seed);

  const ci = new Float32Array(n).fill(P.c_rest);
  const nsr = new Float32Array(n).fill(P.nsr0);
  const jsr = new Float32Array(n);
  const isCRU = new Uint8Array(n);
  const ci2 = new Float32Array(n);

  for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
    if (i % 4 === 0 && j % 2 === 0) { isCRU[j * Nx + i] = 1; jsr[j * Nx + i] = P.sr0; }
  }

  const cfl = () => 0.15 * dx * dx / Math.max(P.D_Ca, P.D_SR);

  const lap = (arr, i, j) => {
    const at = (ii, jj) => { ii = (ii + Nx) % Nx; jj = (jj + Ny) % Ny; return arr[jj * Nx + ii]; };
    const c = arr[j * Nx + i];
    return (4 * (at(i + 1, j) + at(i - 1, j) + at(i, j + 1) + at(i, j - 1)) +
      (at(i + 1, j + 1) + at(i - 1, j + 1) + at(i + 1, j - 1) + at(i - 1, j - 1)) - 20 * c) / (6 * dx * dx);
  };

  let t = 0;

  function step(dtRequested) {
    const h = Math.min(dtRequested ?? dt, cfl());
    for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
      const k = j * Nx + i;
      const c = ci[k], s = nsr[k];
      const up = P.Vmax_up * c * c / (P.K_up * P.K_up + c * c);
      const leak = P.k_leak * (s - c);
      let flux = up - leak;                             // cytosol -> SR
      let rel = 0;
      if (isCRU[k]) {
        const jc = jsr[k];
        const load = Math.pow(Math.max(jc, 0) / P.K_load, 4);
        const cicr = P.k_cicr * Math.pow(Math.max(c, 0) / P.K_cicr, 2);
        const hazard = P.k_fire * (load + cicr);
        if (jc > 5 && rng() < Math.min(1, hazard * h)) {
          /* spark: a fraction of the JSR content is released */
          rel = P.k_rel * Math.max(0, jc - c) * 0.05;
          jsr[k] = Math.max(0, jc - rel * h * 20);
        }
        const refill = P.k_refill * (s - jc);
        jsr[k] = Math.max(0, jsr[k] + h * (refill - rel));
      }
      const dci = P.D_Ca * lap(ci, i, j) - flux + rel;
      const dnsr = P.D_SR * lap(nsr, i, j) + flux;
      let nci = c + h * dci, nnsr = s + h * dnsr;
      if (!Number.isFinite(nci)) nci = P.c_rest;
      if (!Number.isFinite(nnsr)) nnsr = P.nsr0;
      ci2[k] = Math.max(1e-6, nci);
      nsr[k] = Math.max(1e-6, nnsr);
    }
    ci.set(ci2);
    t += h;
    return h;
  }

  /* wave velocity from the arrival times of a Ca threshold along row j0 */
  function waveSpeed(j0 = Ny >> 1, thresh = 1.0, maxMs = 200) {
    const arrivals = new Float32Array(Nx).fill(-1);
    let tt = 0;
    for (let k = 0; k < Math.round(maxMs / dt); k++) {
      step(dt); tt += dt;
      for (let i = 0; i < Nx; i++) if (arrivals[i] < 0 && ci[j0 * Nx + i] > thresh) arrivals[i] = tt;
    }
    const xs = [], ys = [];
    for (let i = 0; i < Nx; i++) if (arrivals[i] >= 0) { xs.push(i * dx); ys.push(arrivals[i]); }
    if (xs.length < 8) return { speed: 0, n: xs.length };
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    const m = xs.length;
    for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; }
    const slope = (m * sxy - sx * sy) / (m * sxx - sx * sx);   // ms per um
    return { speed: slope !== 0 ? 1 / slope : 0, n: xs.length };   // um/ms = mm/s... um per ms
  }

  return { Nx, Ny, dx, ci, nsr, jsr, isCRU, step, waveSpeed, t: () => t, P };
}

export default { CAW, createCaWave };
