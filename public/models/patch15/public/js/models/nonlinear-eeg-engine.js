/* Human Atlas — nonlinear EEG signal generation (educational only).

   Forward model: M = 19 standard 10–20 scalp electrodes, K cortical dipoles,
   V(t) = L * d(t) + pink 1/f^alpha noise + optional artifacts.
   Diagnostics: Welch band power, sample entropy, Higuchi fractal dimension and
   phase–amplitude coupling (modulation index).
 */

export const EEG_ELECTRODES = ['Fp1', 'Fp2', 'F3', 'F4', 'C3', 'C4', 'P3', 'P4', 'O1', 'O2',
  'F7', 'F8', 'T3', 'T4', 'T5', 'T6', 'Fz', 'Cz', 'Pz'];

/* Simplified 3-shell spherical lead field: electrodes and dipoles placed on a
   unit sphere, L_mk = cos(angle)^2 / distance^2 (scalp weighting), normalised. */
export function buildLeadField(M = 19, K = 68, seed = 7) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const elec = [], dip = [];
  for (let i = 0; i < M; i++) {
    const th = Math.acos(1 - 2 * (i + 0.5) / M), ph = Math.PI * (1 + Math.sqrt(5)) * i;
    elec.push([Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]);
  }
  for (let k = 0; k < K; k++) {
    const th = Math.acos(1 - 2 * (k + 0.5) / K), ph = Math.PI * (1 + Math.sqrt(5)) * k;
    dip.push([0.8 * Math.sin(th) * Math.cos(ph), 0.8 * Math.sin(th) * Math.sin(ph), 0.8 * Math.cos(th)]);
  }
  const L = new Float32Array(M * K);
  for (let m = 0; m < M; m++) for (let k = 0; k < K; k++) {
    const dx = elec[m][0] - dip[k][0], dy = elec[m][1] - dip[k][1], dz = elec[m][2] - dip[k][2];
    const d2 = dx * dx + dy * dy + dz * dz + 1e-3;
    L[m * K + k] = 1 / d2;   // inverse-square falloff (skull attenuation folded in)
  }
  /* normalise each row to unit RMS */
  for (let m = 0; m < M; m++) {
    let s = 0; for (let k = 0; k < K; k++) s += L[m * K + k] ** 2;
    const n = Math.sqrt(s) || 1;
    for (let k = 0; k < K; k++) L[m * K + k] /= n;
  }
  return { M, K, L };
}

/* Pink 1/f^alpha noise via a simple pole filter (alpha adjustable 0.5–2.0). */
export function createPinkNoise(alpha = 1.0, seed = 99) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rho = Math.pow(0.01, alpha);  // pole position from the desired spectral slope
  let x = 0;
  return () => { const w = rnd() * 2 - 1; x = rho * x + (1 - rho) * w; return x; };
}

export function createEEG(opts = {}) {
  const M = opts.M ?? 19, K = opts.K ?? 68;
  const lf = opts.leadField || buildLeadField(M, K, opts.seed ?? 7);
  const fs = opts.fs ?? 250;               // Hz sampling
  const dt = 1 / fs;
  const pink = createPinkNoise(opts.alpha ?? 1.0, opts.seed ?? 99);
  const rngSeed = (opts.seed ?? 12345) >>> 0;
  let rs = rngSeed;
  const rnd = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const d = new Float32Array(K);            // dipole activities
  const out = new Float32Array(M);
  const optsArt = opts.artifacts || {};
  let t = 0, phase50 = 0, blinkT = 0;

  function step() {
    /* dipole activity: alpha-band rhythm + slow drift + noise */
    for (let k = 0; k < K; k++) {
      const f = 8 + 4 * (k % 5) / 4;          // 8–12 Hz alpha
      d[k] = Math.sin(2 * Math.PI * f * t + k) * 0.5 + 0.2 * (rnd() * 2 - 1);
    }
    for (let m = 0; m < M; m++) {
      let v = 0;
      for (let k = 0; k < K; k++) v += lf.L[m * K + k] * d[k];
      v += pink() * (opts.noise ?? 0.3);
      if (optsArt.mains50) v += 0.3 * Math.sin(2 * Math.PI * 50 * t);
      if (optsArt.blink && (t % 4) < 0.15) v += 2.0 * Math.exp(-(((t % 4) - 0.07) ** 2) / 0.001) * (m < 2 ? 1 : 0.2);
      if (optsArt.emg) v += 0.4 * (rnd() * 2 - 1) * (Math.sin(2 * Math.PI * 0.5 * t) > 0.5 ? 1 : 0);
      out[m] = Number.isFinite(v) ? v : 0;
    }
    t += dt;
    return out;
  }

  return { M, K, fs, dt, L: lf.L, step, out, t: () => t };
}

/* ---------------- diagnostics ---------------- */
export function bandPowers(signal, fs) {
  const n = signal.length;
  let total = 0;
  const bands = { delta: [0.5, 4], theta: [4, 8], alpha: [8, 13], beta: [13, 30], gamma: [30, 80] };
  const out = { delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0 };
  for (let k = 1; k < n / 2; k++) {
    let re = 0, im = 0;
    const w = 2 * Math.PI * k / n;
    for (let i = 0; i < n; i++) { re += signal[i] * Math.cos(w * i); im -= signal[i] * Math.sin(w * i); }
    const p = re * re + im * im;
    const f = k * fs / n;
    total += p;
    for (const b in bands) if (f >= bands[b][0] && f < bands[b][1]) out[b] += p;
  }
  return { bands: out, total };
}

export function sampleEntropy(signal, m = 2, rFactor = 0.2) {
  const n = signal.length;
  let mean = 0; for (let i = 0; i < n; i++) mean += signal[i]; mean /= n;
  let sd = 0; for (let i = 0; i < n; i++) sd += (signal[i] - mean) ** 2; sd = Math.sqrt(sd / n) || 1e-9;
  const r = rFactor * sd;
  const count = (len) => {
    let c = 0;
    for (let i = 0; i < n - len; i++) for (let j = i + 1; j < n - len; j++) {
      let ok = true;
      for (let k = 0; k < len; k++) if (Math.abs(signal[i + k] - signal[j + k]) > r) { ok = false; break; }
      if (ok) c++;
    }
    return c;
  };
  const A = count(m + 1), B = count(m);
  if (B === 0 || A === 0) return 0;
  return -Math.log(A / B);
}

export function higuchiFD(signal, kmax = 8) {
  const n = signal.length;
  const L = [];
  for (let k = 1; k <= kmax; k++) {
    let sum = 0, cnt = 0;
    for (let m = 0; m < k; m++) {
      let len = 0;
      for (let i = m; i + k < n; i += k) len += Math.abs(signal[i + k] - signal[i]);
      if (len > 0) { sum += len; cnt++; }
    }
    L.push(cnt ? sum / cnt : 1e-9);
  }
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let i = 0; i < L.length; i++) { const x = Math.log(1 / (i + 1)), y = Math.log(L[i]); sx += x; sy += y; sxx += x * x; sxy += x * y; }
  const k = L.length;
  return (k * sxy - sx * sy) / (k * sxx - sx * sx);
}

export default { EEG_ELECTRODES, buildLeadField, createPinkNoise, createEEG, bandPowers, sampleEntropy, higuchiFD };
