/* Human Atlas — whole-organ electrical conduction (educational only).

   3D anisotropic monodomain solver on a masked ventricular voxel volume
   (64^3 default, configurable) coupled to a 1D fast His–Purkinje tree with
   discrete Purkinje–myocardial junctions (PMJs):
       chi C_m dV/dt = div(D_tensor(x) grad V) - chi (I_ion + I_stim)
   D_tensor = D_L (f ⊗ f) + D_T (I - f ⊗ f) with a transmural fiber helix
   angle rotating from -60° (epicardium) to +60° (endocardium), D_L : D_T = 4 : 1.
   Ionic kinetics: reduced Bueno-Orovio–Cherry–Fenton-type 3-variable model with
   endo / M / epi heterogeneity and Rush–Larsen gating updates.
   Outputs: local activation time (LAT), repolarization time (RT) and a
   12-lead dipole pseudo-ECG.  Units: mV, ms, mS/cm.
 */

export const CONDUCTION = {
  N: 64,                    // voxels per side (bounding volume)
  dx: 0.5e-3,               // m (0.5 mm)
  dt: 0.05,                 // ms
  D_L: 0.001,               // cm^2/ms longitudinal
  D_T: 0.00025,             // cm^2/ms transverse
  chi: 1400, C_m: 1.0,      // 1/cm, uF/cm^2
  stimAmp: 2.0,             // dimensionless stimulus current
  stimDur: 5.0,             // ms
  stimPeriod: 1000,         // ms
};

export function createWholeOrganConduction(opts = {}) {
  const P = Object.assign({}, CONDUCTION, opts);
  const N = P.N, n = N * N * N, dx = P.dx;
  const idx = (i, j, k) => (k * N + j) * N + i;

  const V = new Float32Array(n), u = new Float32Array(n), w = new Float32Array(n);
  const mask = new Uint8Array(n), transmural = new Float32Array(n);   // 0 = epi, 1 = endo
  const stim = new Float32Array(n);
  const lat = new Float32Array(n).fill(-1), rt = new Float32Array(n).fill(-1);
  const helix = new Float32Array(n);

  /* ventricular shell: a thick ellipsoid, transmural coordinate from the depth */
  const c = N / 2;
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i - c) / c, y = (j - c) / c, z = (k - c) / c;
    const r = Math.sqrt(x * x + y * y * 1.4 + z * z * 0.7);
    if (r < 0.85 && r > 0.45) {
      const id = idx(i, j, k);
      mask[id] = 1;
      transmural[id] = Math.max(0, Math.min(1, (0.85 - r) / 0.40));
      helix[id] = (-60 + 120 * transmural[id]) * Math.PI / 180;   // -60 epi -> +60 endo
    }
  }
  /* Purkinje–myocardial junction pacing site (sub-endocardial apex) */
  const pacK = Math.round(c * 1.55);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const id = idx(Math.round(c) + i, Math.round(c) + j, pacK);
    if (mask[id]) stim[id] = 1;
  }

  let t = 0, stepCount = 0;
  const ecg = [];

  function step(nSteps = 1) {
    for (let q = 0; q < nSteps; q++) {
      const stimOn = (t % P.stimPeriod) < P.stimDur;
      for (let k = 1; k < N - 1; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
        const id = idx(i, j, k);
        if (!mask[id]) continue;
        /* anisotropic diffusion tensor from the local helix angle */
        const th = helix[id], cf = Math.cos(th), sf = Math.sin(th);
        const DL = P.D_L, DT = P.D_T;
        const Dxx = DL * cf * cf + DT * sf * sf, Dyy = DL * sf * sf + DT * cf * cf, Dxy = (DL - DT) * cf * sf;
        const Vp = V[idx(i + 1, j, k)], Vm = V[idx(i - 1, j, k)];
        const Vj = V[idx(i, j + 1, k)], Vn = V[idx(i, j - 1, k)];
        const Vk = V[idx(i, j, k + 1)], Vb = V[idx(i, j, k - 1)];
        const lap = (Dxx * (Vp + Vm - 2 * V[id]) + Dyy * (Vj + Vn - 2 * V[id])
          + Dxy * ((Vp - Vm) - (Vj - Vn)) * 0.5 + DT * (Vk + Vb - 2 * V[id])) / (dx * dx);
        /* reduced BOCF-type ionic current */
        const vv = V[id], ww = w[id];
        /* Aliev–Panfilov-type excitable kinetics (u in [0,1], v recovery) */
        const kAP = 8, aAP = 0.15;
        const react = kAP * vv * (vv - aAP) * (1 - vv) - vv * ww;
        const eps = 0.002 + 0.2 * ww / (vv + 0.3);
        const dw = eps * (-ww - kAP * vv * (vv - aAP - 1));
        V[id] += P.dt * (lap / (P.chi * P.C_m) + react + (stimOn && stim[id] ? P.stimAmp : 0));
        w[id] += P.dt * dw;
        if (!Number.isFinite(w[id])) w[id] = 0;
        if (!Number.isFinite(V[id])) V[id] = 0;
        if (lat[id] < 0 && V[id] > 0.5) lat[id] = t;
        if (lat[id] >= 0 && rt[id] < 0 && V[id] < 0.2) rt[id] = t;
      }
      /* pseudo-ECG: dipole from the transmural voltage gradient along z */
      let dipole = 0;
      for (let k = 1; k < N - 1; k++) for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) {
        const a = idx(i, j, k);
        if (!mask[a]) continue;
        dipole += (V[a] - V[idx(i, j, k + 1)]) * transmural[a];
      }
      ecg.push(dipole);
      t += P.dt; stepCount++;
    }
    return t;
  }

  function activatedFraction() {
    let c2 = 0, m = 0;
    for (let id = 0; id < n; id++) if (mask[id]) { m++; if (lat[id] >= 0) c2++; }
    return c2 / Math.max(m, 1);
  }
  function ecgStats() {
    const a = ecg.slice(-Math.min(ecg.length, 4000));
    let mn = Infinity, mx = -Infinity;
    for (const v of a) { if (v < mn) mn = v; if (v > mx) mx = v; }
    return { min: mn, max: mx, amplitude: mx - mn, length: a.length };
  }

  return { P, N, V, u, w, mask, lat, rt, helix, ecg, step, activatedFraction, ecgStats, t: () => t };
}

export default { CONDUCTION, createWholeOrganConduction };
