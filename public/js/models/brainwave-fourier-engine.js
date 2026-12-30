/* Human Atlas — FFT / PSD / spectral edge analysis (educational only).

   Pure-JS radix-2 FFT, Hann / Blackman windowing, Welch periodogram PSD,
   spectral edge frequency SEF95 and band-power integration.  Units: Hz, uV^2/Hz.
 */
export function fft(re, im) {
  const n = re.length;
  /* bit-reversal */
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
  return { re, im };
}

export function windowFn(x, kind = 'hann') {
  const n = x.length;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const w = kind === 'blackman'
      ? 0.42 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)) + 0.08 * Math.cos(4 * Math.PI * i / (n - 1))
      : 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1));
    out[i] = x[i] * w;
  }
  return out;
}

export function welchPSD(x, fs, segSize = 256) {
  const nSeg = Math.floor(x.length / segSize);
  const psd = new Float64Array(segSize / 2 + 1);
  for (let s = 0; s < nSeg; s++) {
    const re = new Float32Array(segSize), im = new Float32Array(segSize);
    const w = windowFn(x.subarray(s * segSize, (s + 1) * segSize));
    for (let i = 0; i < segSize; i++) re[i] = w[i];
    fft(re, im);
    for (let k = 0; k <= segSize / 2; k++) psd[k] += (re[k] * re[k] + im[k] * im[k]) / segSize;
  }
  for (let k = 0; k < psd.length; k++) psd[k] /= Math.max(nSeg, 1);
  const freqs = new Float64Array(psd.length);
  for (let k = 0; k < psd.length; k++) freqs[k] = k * fs / segSize;
  return { freqs, psd };
}

export function sef95(freqs, psd) {
  let total = 0;
  for (let k = 0; k < psd.length; k++) total += psd[k];
  let acc = 0;
  for (let k = 0; k < psd.length; k++) { acc += psd[k]; if (acc >= 0.95 * total) return freqs[k]; }
  return freqs[freqs.length - 1];
}

export function bandPower(freqs, psd, lo, hi) {
  let s = 0;
  for (let k = 0; k < psd.length; k++) if (freqs[k] >= lo && freqs[k] < hi) s += psd[k];
  return s;
}

export default { fft, windowFn, welchPSD, sef95, bandPower };
