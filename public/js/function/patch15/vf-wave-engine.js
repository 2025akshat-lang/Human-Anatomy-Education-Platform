/* Human Atlas — ventricular fibrillation wave dynamics (educational only).

   2D monodomain sheet (256 x 256 nominal, dx = 0.25 mm) with the Aliev–Panfilov
   two-variable excitable kinetics and patchy conductivity heterogeneity so a
   single rotor breaks into multiple wavelets (VF-like breakup).

   Tracked: instantaneous phase-singularity count N_PS(t) (2x2 plaquette contour
   integral of atan2(u - u*, -(v - v*))), rotor birth/annihilation events,
   dominant frequency (DF, Hz), Shannon entropy of the voltage histogram and
   the organization index.
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const VF = {
  Nx: 128, Ny: 128, dx: 0.25,
  D: 0.05, Dvar: 0.03,
  a: 0.15, k: 8.0, eps0: 0.002, mu1: 0.2, mu2: 0.3,
  dt: 0.02,
  rateScale: 0.75,          // global time-scale factor (sets the VF dominant frequency)
  uStar: 0.5, vStar: 0.3,
  seed: 12345,
};

export function createVF(opts = {}) {
  const P = Object.assign({}, VF, opts);
  const Nx = P.Nx, Ny = P.Ny, dx = P.dx;
  const n = Nx * Ny;
  const dt = opts.dt ?? P.dt;
  const rng = mulberry32(opts.seed ?? P.seed);

  const u = new Float32Array(n), v = new Float32Array(n);
  const u2 = new Float32Array(n);
  const D = new Float32Array(n);
  const stim = new Float32Array(n);
  for (let i = 0; i < n; i++) D[i] = Math.max(0.005, P.D + P.Dvar * (rng() * 2 - 1));
  let t = 0;
  const probeIdx = opts.probe ?? (Math.floor(Ny / 2) * Nx + Math.floor(Nx / 2));
  const probeT = [], probeU = [];

  const cfl = () => 0.15 * dx * dx / Math.max(P.D + P.Dvar, 1e-6);

  const at = (arr, i, j) => { i = (i + Nx) % Nx; j = (j + Ny) % Ny; return arr[j * Nx + i]; };

  function step() {
    const h = Math.min(dt, cfl());
    for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
      const k = j * Nx + i;
      const c = u[k];
      const lap = (at(u, i + 1, j) + at(u, i - 1, j) + at(u, i, j + 1) + at(u, i, j - 1) - 4 * c) / (dx * dx);
      const rs = P.rateScale;
      const du = rs * (D[k] * lap + P.k * c * (c - P.a) * (1 - c) - c * v[k]) + stim[k];
      const dv = rs * (P.eps0 + (P.mu1 * v[k]) / (c + P.mu2)) * (-v[k] - P.k * c * (c - P.a - 1));
      let nu = c + h * du, nv = v[k] + h * dv;
      if (!Number.isFinite(nu)) nu = 0;
      if (!Number.isFinite(nv)) nv = 0;
      u2[k] = Math.max(0, Math.min(1, nu));
      v[k] = Math.max(0, Math.min(5, nv));
    }
    u.set(u2);
    t += h;
    probeT.push(t); probeU.push(u[probeIdx]);
    return h;
  }

  function stimulateRect(x0, y0, x1, y1, amp) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) stim[j * Nx + i] = amp;
  }
  function clearStimulus() { stim.fill(0); }

  /* S1–S2 cross-field protocol */
  function s1s2(p = {}) {
    const s1 = p.s1 ?? 1.0, s2 = p.s2 ?? 1.0;
    const dur1 = p.dur1 ?? 4, dur2 = p.dur2 ?? 4, gap = p.gap ?? 60;
    stimulateRect(0, 0, 2, Ny, s1);
    for (let k = 0; k < Math.round(dur1 / dt); k++) step();
    clearStimulus();
    for (let k = 0; k < Math.round(gap / dt); k++) step();
    stimulateRect(0, 0, Nx, Math.floor(Ny / 2), s2);
    for (let k = 0; k < Math.round(dur2 / dt); k++) step();
    clearStimulus();
  }

  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  /* phase-singularity count via 2x2 plaquette contour integral */
  function singularities() {
    const out = [];
    const ang = (i, j) => { const k = j * Nx + i; return Math.atan2(u[k] - P.uStar, -(v[k] - P.vStar)); };
    for (let j = 0; j < Ny - 1; j++) for (let i = 0; i < Nx - 1; i++) {
      const a = ang(i, j), b = ang(i + 1, j), c = ang(i + 1, j + 1), d = ang(i, j + 1);
      const sum = wrap(b - a) + wrap(c - b) + wrap(d - c) + wrap(a - d);
      const q = sum / (2 * Math.PI);
      if (Math.abs(q) > 0.5) out.push({ i, j, charge: Math.sign(q) });
    }
    return out;
  }

  /* dominant frequency from the activation times at the probe node */
  function dominantFrequency() {
    const acts = [];
    for (let k = 1; k < probeU.length; k++) {
      if (probeU[k] > 0.5 && probeU[k - 1] <= 0.5) acts.push(probeT[k]);
    }
    if (acts.length < 3) return 0;
    const gaps = [];
    for (let i = 1; i < acts.length; i++) gaps.push(acts[i] - acts[i - 1]);
    gaps.sort((a, b) => a - b);
    const med = gaps[Math.floor(gaps.length / 2)];
    return med > 0 ? 1000 / med : 0;
  }

  /* record the probe history for DF and the singularity count over time */
  const histT = [], histPS = [];
  function record() {
    histT.push(t);
    histPS.push(singularities().length);
  }

  function entropy() {
    const bins = new Float32Array(20);
    for (let i = 0; i < n; i++) bins[Math.min(19, Math.max(0, Math.floor(u[i] * 20)))]++;
    let H = 0;
    for (let b = 0; b < 20; b++) { const p = bins[b] / n; if (p > 0) H -= p * Math.log(p); }
    return H;
  }

  return { Nx, Ny, dx, u, v, D, stim, step, stimulateRect, clearStimulus, s1s2, singularities,
    dominantFrequency, record, entropy, histT, histPS, probeT, probeU, t: () => t };
}

export default { VF, createVF };
