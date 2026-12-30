/* Human Atlas — FFT signal adapter (educational only).

   Thin adapter over the existing brainwave-fourier-engine.js (zero duplicate
   FFT code) for general physiological time-series spectra, cross-spectrum and
   coherence.
 */
import { fft, windowFn, welchPSD, bandPower, sef95 } from './brainwave-fourier-engine.js';

/* one-sided amplitude spectrum of a signal at sampling rate fs */
export function amplitudeSpectrum(x, fs, windowKind = 'hann') {
  const n = x.length;
  const w = windowFn(x, windowKind);
  const re = Float32Array.from(w), im = new Float32Array(n);
  fft(re, im);
  const half = n >> 1;
  const amp = new Float32Array(half + 1), freqs = new Float32Array(half + 1);
  for (let k = 0; k <= half; k++) {
    amp[k] = Math.hypot(re[k], im[k]) / n * 2;
    freqs[k] = k * fs / n;
  }
  return { freqs, amp };
}

/* cross-spectrum and magnitude-squared coherence between two signals */
export function coherence(x, y, fs, segSize = 256) {
  const nSeg = Math.floor(Math.min(x.length, y.length) / segSize);
  const half = segSize >> 1;
  const Sxy = new Float64Array(half + 1), Sxx = new Float64Array(half + 1), Syy = new Float64Array(half + 1);
  for (let s = 0; s < nSeg; s++) {
    const wx = windowFn(x.subarray(s * segSize, (s + 1) * segSize));
    const wy = windowFn(y.subarray(s * segSize, (s + 1) * segSize));
    const rx = Float32Array.from(wx), ix = new Float32Array(segSize);
    const ry = Float32Array.from(wy), iy = new Float32Array(segSize);
    fft(rx, ix); fft(ry, iy);
    for (let k = 0; k <= half; k++) {
      const cxr = rx[k] * ry[k] + ix[k] * iy[k];
      const cxi = ix[k] * ry[k] - rx[k] * iy[k];
      Sxy[k] += Math.hypot(cxr, cxi);
      Sxx[k] += rx[k] * rx[k] + ix[k] * ix[k];
      Syy[k] += ry[k] * ry[k] + iy[k] * iy[k];
    }
  }
  const coh = new Float64Array(half + 1);
  for (let k = 0; k <= half; k++) coh[k] = (Sxy[k] * Sxy[k]) / Math.max(Sxx[k] * Syy[k], 1e-30);
  return { coherence: coh, freqs: Float64Array.from({ length: half + 1 }, (_, k) => k * fs / segSize) };
}

export function createSignalSpectrum(opts = {}) {
  const fs = opts.fs ?? 250;
  return { fs, spectrum: (x) => amplitudeSpectrum(x, fs), psd: (x, seg) => welchPSD(x, fs, seg ?? 256),
    coherence: (x, y, seg) => coherence(x, y, fs, seg ?? 256), bandPower, sef95 };
}

export default { amplitudeSpectrum, coherence, createSignalSpectrum };
