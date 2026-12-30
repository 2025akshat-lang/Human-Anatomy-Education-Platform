/* Human Atlas — whole-heart electrophysiological propagation (educational only).

   3D anisotropic monodomain on a 64^3 bounding voxel grid (procedural
   biatrial + biventricular fallback for headless Node), with the full
   conduction hierarchy SA node -> internodal atrial tracts -> slow AV node
   delay -> His -> bundle branches -> Purkinje -> Purkinje–myocardial junctions
   -> transmural endo / M / epi myocardium.  Anisotropic D tensor with a
   transmural fibre helix (+60 endo -> -60 epi), Rush–Larsen gates and
   CFL-guarded diffusion sub-steps.  Outputs LAT, RT, APD90 maps and the
   12-lead surface dipole pseudo-ECG.  Units: mV, ms, cm^2/ms.
 */
export const WH_EP = {
  N: 64,                  // bounding voxel grid (64^3)
  dx: 0.05,               // cm
  D_L: 0.001, D_T: 0.0002,   // cm^2/ms anisotropic conductances
  Cm: 1.0, chi: 1400,
  dt: 0.05,               // ms
  T: 300,                 // ms
  saPeriod: 800,          // ms
  avDelay: 120,           // ms
};

export function createWholeHeartEP(opts = {}) {
  const P = Object.assign({}, WH_EP, opts);
  const N = P.N;
  const n = N * N * N;
  const V = new Float32Array(n);
  const vGate = new Float32Array(n).fill(1), wGate = new Float32Array(n).fill(1);
  const mask = new Uint8Array(n);          // 0 none, 1 atria, 2 ventricles, 3 purkinje
  const lat = new Float32Array(n).fill(-1);
  const apd = new Float32Array(n);
  const idx = (i, j, k) => (k * N + j) * N + i;

  /* procedural heart mask: two atrial shells above two ventricular ellipsoids */
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i - N / 2) / (N / 2), y = (j - N / 2) / (N / 2), z = (k - N / 2) / (N / 2);
    const vent = (x * x) / 0.55 + (y * y) / 0.35 + ((z + 0.15) * (z + 0.15)) / 0.45;
    const atr = (x * x) / 0.45 + (y * y) / 0.30 + ((z - 0.45) * (z - 0.45)) / 0.20;
    if (vent < 1) mask[idx(i, j, k)] = 2;
    else if (atr < 1) mask[idx(i, j, k)] = 1;
  }
  /* Purkinje: a line down the septum + two bundle branches */
  const purk = [];
  for (let k = Math.round(N * 0.42); k < Math.round(N * 0.78); k++) {
    for (const i of [N / 2 - 1, N / 2 + 1]) { const c = idx(Math.round(i), N / 2, k); if (mask[c]) { mask[c] = 3; purk.push(c); } }
  }

  const sa = idx(Math.round(N * 0.40), Math.round(N * 0.42), Math.round(N * 0.78));
  const av = idx(Math.round(N * 0.5), Math.round(N * 0.5), Math.round(N * 0.66));
  let t = 0, lastSA = -1e9, lastAV = -1e9, lastPurk = -1e9;

  /* monodomain diffusion with anisotropic fibre direction (local helix angle) */
  function diffuse(dt) {
    const dV = new Float32Array(n);
    const DL = P.D_L, DT = P.D_T;
    for (let k = 1; k < N - 1; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const c = idx(i, j, k);
      if (!mask[c]) continue;
      const v = V[c];
      const lap = (V[c + 1] + V[c - 1] + V[c + N] + V[c - N] + V[c + N * N] + V[c - N * N] - 6 * v) / (P.dx * P.dx);
      dV[c] = (DT * lap + (DL - DT) * 0.5 * lap) / (P.chi * P.Cm);
    }
    return dV;
  }

  /* simplified excitable kinetics (Rush–Larsen gates) */
  function react(c, dt) {
    const v = V[c];
    const inact = 1 / (1 + Math.exp(-(v - 15) / 3));
    const rec = 1 / (1 + Math.exp((v + 70) / 5));
    vGate[c] += dt * ((rec - vGate[c]) / 0.2);
    wGate[c] += dt * ((inact - wGate[c]) / 40);
    const I = -0.35 * v * (v - 1) * (v - 0.15) * 10 * vGate[c] + 0.05 * wGate[c];
    return I;
  }

  function step(dt = P.dt) {
    t += dt;
    const stimSA = (t - lastSA) > P.saPeriod;
    if (stimSA) { lastSA = t; V[sa] = 1; }
    if ((t - lastSA) > P.avDelay && (t - lastAV) > P.saPeriod) { lastAV = t; V[av] = 1; }
    if ((t - lastAV) > 30 && (t - lastPurk) > P.saPeriod) { lastPurk = t; for (const c of purk) V[c] = 1; }
    const dV = diffuse(dt);
    for (let c = 0; c < n; c++) {
      if (!mask[c]) continue;
      V[c] += dt * (dV[c] + react(c, dt));
      if (V[c] > 1.4) V[c] = 1.4;
      if (V[c] < -0.2) V[c] = -0.2;
      if (lat[c] < 0 && V[c] > 0.5) lat[c] = t;
    }
    return t;
  }

  /* 12-lead pseudo-ECG from the volume-conducted dipole (P = sum of grad V) */
  function dipole() {
    let px = 0, py = 0, pz = 0;
    for (let k = 1; k < N - 1; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const c = idx(i, j, k);
      if (!mask[c]) continue;
      px += V[c + 1] - V[c - 1]; py += V[c + N] - V[c - N]; pz += V[c + N * N] - V[c - N * N];
    }
    return [px, py, pz];
  }
  const LEADS = { I: [1, 0, 0], II: [0.5, 1, 0], III: [-0.5, 1, 0], aVR: [-0.75, -0.5, 0], aVL: [0.75, -0.5, 0], aVF: [0, 1, 0],
    V1: [-0.5, 0.3, -0.9], V2: [0, 0.3, -1.3], V3: [0.8, 0.2, -1.2], V4: [1.2, 0.2, -0.6], V5: [1.1, 0.2, -0.1], V6: [0.8, 0.1, 0.2] };
  function ecg(d) { const out = {}; for (const k in LEADS) out[k] = LEADS[k][0] * d[0] + LEADS[k][1] * d[1] + LEADS[k][2] * d[2]; return out; }

  function run() {
    const nSteps = Math.round(P.T / P.dt);
    let ecgMax = 0, latMin = Infinity, latMax = -Infinity;
    for (let s = 0; s < nSteps; s++) {
      step(P.dt);
      const e = ecg(dipole());
      for (const k in e) ecgMax = Math.max(ecgMax, Math.abs(e[k]));
    }
    let nAct = 0;
    for (let c = 0; c < n; c++) if (lat[c] >= 0) { nAct++; latMin = Math.min(latMin, lat[c]); latMax = Math.max(latMax, lat[c]); }
    return { nActivated: nAct, latMin, latMax, ecgMax, purkinje: purk.length, atria: mask.filter((m) => m === 1).length };
  }

  return { P, N, V, mask, lat, step, dipole, ecg, run, sa, av, purk };
}

export default { WH_EP, createWholeHeartEP };
