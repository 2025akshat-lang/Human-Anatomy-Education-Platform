/* Human Atlas — wavelet analysis (educational only).

   Continuous wavelet transform (complex Morlet) scalogram across log-spaced
   frequencies plus discrete Haar / Daubechies-4 multiresolution decomposition
   for non-stationary spikes and chirps.
 */
export function morletWavelet(t, f, sigma = 6) {
  const re = Math.exp(-0.5 * t * t) * Math.cos(2 * Math.PI * f * t);
  const im = Math.exp(-0.5 * t * t) * Math.sin(2 * Math.PI * f * t);
  return { re, im };
}

export function cwt(x, fs, freqs) {
  const n = x.length;
  const scal = [];
  for (const f of freqs) {
    const mag = new Float32Array(n);
    const halfW = Math.round(fs / Math.max(f, 1e-6) * 2);
    for (let i = 0; i < n; i++) {
      let re = 0, im = 0;
      for (let j = -halfW; j <= halfW; j++) {
        const idx = i + j;
        if (idx < 0 || idx >= n) continue;
        const t = j / fs;
        const w = morletWavelet(t, f, 6);
        re += x[idx] * w.re; im += x[idx] * w.im;
      }
      mag[i] = Math.hypot(re, im);
    }
    scal.push({ f, mag });
  }
  return scal;
}

/* discrete Haar DWT one level */
export function haarLevel(x) {
  const n = x.length >> 1;
  const approx = new Float32Array(n), detail = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    approx[i] = (x[2 * i] + x[2 * i + 1]) / Math.SQRT2;
    detail[i] = (x[2 * i] - x[2 * i + 1]) / Math.SQRT2;
  }
  return { approx, detail };
}

/* multiresolution decomposition (levels of Haar) */
export function multiresolution(x, levels = 4) {
  const out = [];
  let a = Float32Array.from(x);
  for (let l = 0; l < levels && a.length > 2; l++) {
    const { approx, detail } = haarLevel(a);
    out.push({ level: l, approx, detail });
    a = approx;
  }
  return out;
}

export function logFreqs(fMin, fMax, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(fMin * Math.pow(fMax / fMin, i / (n - 1)));
  return out;
}

export default { morletWavelet, cwt, haarLevel, multiresolution, logFreqs };
