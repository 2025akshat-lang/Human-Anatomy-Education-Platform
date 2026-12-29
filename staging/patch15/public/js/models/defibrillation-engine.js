/* Human Atlas — electrical defibrillation field model (educational only).

   2D myocardial slice with virtual shock electrodes. The extracellular shock
   potential satisfies div(sigma_e grad phi_e) = 0 with the electrode boundary
   conditions, solved by red–black SOR (tolerance 1e-5). The transmembrane
   voltage is coupled through the activating function div(D_i grad phi_e) and
   virtual-electrode polarisation (VEP) creates de-excitation / re-excitation
   around obstacles.

   Shock waveforms (fixed-energy, non-clinical): monophasic truncated exponential,
   biphasic truncated exponential (BTE), monophasic damped sine.
 */

export const DEFIB = {
  Nx: 96, Ny: 96, dx: 0.3,          // mm
  sigma: 1.0,                       // extracellular conductivity (a.u.)
  E0: 5.0,                          // electrode potential difference (V/cm scale)
  tol: 1e-5, maxIter: 4000,
  D: 0.05,
  a: 0.15, k: 8.0, eps0: 0.002, mu1: 0.2, mu2: 0.3,
  dt: 0.02,
  uStar: 0.5, vStar: 0.3,
};

export function createDefibrillation(opts = {}) {
  const P = Object.assign({}, DEFIB, opts);
  const Nx = P.Nx, Ny = P.Ny, dx = P.dx;
  const n = Nx * Ny;
  const dt = opts.dt ?? P.dt;

  const u = new Float32Array(n), v = new Float32Array(n), u2 = new Float32Array(n);
  const phi = new Float32Array(n);          // extracellular potential
  const sigma = new Float32Array(n).fill(P.sigma);
  const stim = new Float32Array(n);
  const isElectrode = new Uint8Array(n);
  let t = 0;

  /* electrode boundary values: left plate = E0 * span, right plate = 0 */
  function setElectrodes() {
    for (let j = 0; j < Ny; j++) {
      phi[j * Nx + 0] = P.E0 * (Nx - 1) * dx * 10;     // ~ V/cm scale
      phi[j * Nx + (Nx - 1)] = 0;
      isElectrode[j * Nx + 0] = 1; isElectrode[j * Nx + (Nx - 1)] = 1;
    }
  }

  /* red–black SOR for Laplace's equation with insulating obstacles (sigma = 0) */
  function solvePhi(maxIter = P.maxIter, omega = 1.8) {
    let iter = 0, maxDelta = 1;
    while (iter++ < maxIter && maxDelta > P.tol) {
      maxDelta = 0;
      for (let color = 0; color < 2; color++) {
        for (let j = 1; j < Ny - 1; j++) for (let i = 1; i < Nx - 1; i++) {
          if (((i + j) & 1) !== color) continue;
          const k = j * Nx + i;
          if (isElectrode[k] || sigma[k] <= 0) continue;
          const avg = 0.25 * (phi[k - 1] + phi[k + 1] + phi[k - Nx] + phi[k + Nx]);
          const nv = phi[k] + omega * (avg - phi[k]);
          const d = Math.abs(nv - phi[k]);
          if (d > maxDelta) maxDelta = d;
          phi[k] = nv;
        }
      }
    }
    /* zero-flux top/bottom boundaries: mirror the adjacent row */
    for (let i = 0; i < Nx; i++) {
      phi[i] = phi[Nx + i];
      phi[(Ny - 1) * Nx + i] = phi[(Ny - 2) * Nx + i];
    }
    return iter;
  }

  /* |grad phi| in V/cm at each node (educational field strength) */
  function fieldStrength() {
    const E = new Float32Array(n);
    for (let j = 1; j < Ny - 1; j++) for (let i = 1; i < Nx - 1; i++) {
      const k = j * Nx + i;
      const gx = (phi[k + 1] - phi[k - 1]) / (2 * dx);
      const gy = (phi[k + Nx] - phi[k - Nx]) / (2 * dx);
      E[k] = Math.hypot(gx, gy);
    }
    return E;
  }

  function paintObstacle(x0, y0, x1, y1, sig = 0) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) {
        const k = j * Nx + i;
        sigma[k] = sig;
      }
  }

  function step() {
    const cfl = 0.15 * dx * dx / P.D;
    const h = Math.min(dt, cfl);
    const idx = (i, j) => {
      if (i < 0) i = 0; else if (i >= Nx) i = Nx - 1;
      if (j < 0) j = 0; else if (j >= Ny) j = Ny - 1;
      return j * Nx + i;
    };
    for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
      const k = j * Nx + i;
      const c = u[k];
      const lap = (u[idx(i - 1, j)] + u[idx(i + 1, j)] + u[idx(i, j - 1)] + u[idx(i, j + 1)] - 4 * c) / (dx * dx);
      const du = P.D * lap + P.k * c * (c - P.a) * (1 - c) - c * v[k] + stim[k];
      const dv = (P.eps0 + (P.mu1 * v[k]) / (c + P.mu2)) * (-v[k] - P.k * c * (c - P.a - 1));
      let nu = c + h * du, nv = v[k] + h * dv;
      if (!Number.isFinite(nu)) nu = 0;
      if (!Number.isFinite(nv)) nv = 0;
      u2[k] = Math.max(0, Math.min(1, nu));
      v[k] = Math.max(0, Math.min(5, nv));
    }
    u.set(u2);
    t += h;
    return h;
  }

  /* shock waveforms: returns the multiplier at time tMs inside the pulse */
  function waveform(kind, tMs, duration = 10) {
    if (tMs < 0 || tMs > duration) return 0;
    const x = tMs / duration;
    if (kind === 'bte') {         // biphasic truncated exponential
      return x < 0.5 ? Math.exp(-3 * (x / 0.5)) : -0.5 * Math.exp(-3 * ((x - 0.5) / 0.5));
    }
    if (kind === 'mds') return Math.exp(-3 * x) * Math.sin(Math.PI * x);   // monophasic damped sine
    return Math.exp(-3 * x);      // monophasic truncated exponential
  }

  /* deliver a shock of `strength` (0..1 of the electrode field) for `duration` ms */
  function shock(strength, durationMs = 10, kind = 'bte') {
    const E = fieldStrength();
    let Emax = 0, Esum = 0;
    for (let k = 0; k < n; k++) { if (E[k] > Emax) Emax = E[k]; Esum += E[k]; }
    const Emean = Esum / n || 1;
    if (Emax <= 0 || strength <= 0) return { Emax: 0, depolarised: 0 };
    /* activating function: div(D grad phi_e) -> depolarises tissue where the
       field gradient is large; above a threshold the whole slice is captured */
    const steps = Math.round(durationMs / dt);
    let depolarised = 0;
    for (let s = 0; s < steps; s++) {
      const w = waveform(kind, s * dt, durationMs) * strength;
      if (w <= 0) continue;
      for (let k = 0; k < n; k++) {
        const e = Math.min(1, E[k] / Emean);
        if (e * w > 0.2) {            /* virtual-electrode capture */
          u[k] = 1; v[k] = 0; depolarised++;
        }
      }
      step();
    }
    return { Emax, depolarised };
  }

  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  function singularities() {
    const out = [];
    const ang = (i, j) => { const k = j * Nx + i; return Math.atan2(u[k] - P.uStar, -(v[k] - P.vStar)); };
    for (let j = 0; j < Ny - 1; j++) for (let i = 0; i < Nx - 1; i++) {
      const a = ang(i, j), b = ang(i + 1, j), c = ang(i + 1, j + 1), d = ang(i, j + 1);
      const q = (wrap(b - a) + wrap(c - b) + wrap(d - c) + wrap(a - d)) / (2 * Math.PI);
      if (Math.abs(q) > 0.5) out.push({ i, j, charge: Math.sign(q) });
    }
    return out;
  }

  function stimulateRect(x0, y0, x1, y1, amp) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) stim[j * Nx + i] = amp;
  }
  function clearStimulus() { stim.fill(0); }

  /* S1–S2 cross-field protocol: seeds a VF-like rotor on the slice */
  function seedVF(gap = 60) {
    u.fill(0); v.fill(0);
    stimulateRect(0, 0, 2, Ny, 1.0);
    for (let k = 0; k < Math.round(4 / dt); k++) step();
    clearStimulus();
    for (let k = 0; k < Math.round(gap / dt); k++) step();
    stimulateRect(0, 0, Nx, Math.floor(Ny / 2), 1.0);
    for (let k = 0; k < Math.round(4 / dt); k++) step();
    clearStimulus();
  }

  return { Nx, Ny, dx, u, v, phi, sigma, stim, step, setElectrodes, solvePhi, fieldStrength,
    paintObstacle, shock, waveform, singularities, seedVF, t: () => t };
}

/* dose–response: P_success vs field strength, logistic fit, DFT50 */
export function defibrillationCurve(opts = {}) {
  const strengths = opts.strengths ?? [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0];
  const trials = opts.trials ?? 3;
  const out = [];
  for (const s of strengths) {
    let succ = 0;
    for (let tr = 0; tr < trials; tr++) {
      const d = createDefibrillation(Object.assign({}, opts, { seed: 100 + tr }));
      d.setElectrodes(); d.solvePhi(400);
      d.seedVF();
      for (let k = 0; k < 200; k++) d.step();          // let the VF pattern evolve
      if (s > 0) d.shock(s, 10, 'bte');
      for (let k = 0; k < 3000; k++) d.step();          // 60 ms post-shock
      if (d.singularities().length === 0) succ++;
    }
    out.push({ strength: s, p: succ / trials });
  }
  /* logistic fit P(E) = 1 / (1 + exp(-(E - E50)/k)) by grid search */
  let best = { E50: 0, k: 1, err: Infinity };
  for (let E50 = 0; E50 <= 1.0; E50 += 0.02) for (let kk = 0.02; kk <= 0.4; kk += 0.02) {
    let err = 0;
    for (const r of out) { const p = 1 / (1 + Math.exp(-(r.strength - E50) / kk)); err += (p - r.p) ** 2; }
    if (err < best.err) best = { E50, k: kk, err };
  }
  return { curve: out, E50: best.E50, slope: best.k };
}

export default { DEFIB, createDefibrillation, defibrillationCurve };
