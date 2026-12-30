/* Human Atlas — heart-rate variability model (educational only).

   Coupled sympathetic (LF, ~0.1 Hz Mayer) and vagal respiratory sinus
   arrhythmia (HF, ~0.25 Hz) drive an integral pulse frequency modulation
   (IPFM) generator of RR intervals, from which SDNN, RMSSD, pNN50 and the
   LF/HF power ratio are computed.  Units: s, Hz, ms.
 */
export const HRV = {
  meanHR: 70,            // beats/min
  lfAmp: 0.06,           // relative LF modulation
  hfAmp: 0.10,           // relative HF (RSA) modulation
  lfHz: 0.10, hfHz: 0.25,
  dt: 0.01,              // s
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createHRV(opts = {}) {
  const P = Object.assign({}, HRV, opts);
  const rng = mulberry32(P.seed);
  const T0 = 60 / P.meanHR;

  /* instantaneous rate modulation m(t) -> IPFM threshold crossings */
  function modulation(t) {
    return 1 + P.lfAmp * Math.sin(2 * Math.PI * P.lfHz * t)
      + P.hfAmp * Math.sin(2 * Math.PI * P.hfHz * t)
      + 0.02 * (rng() - 0.5);
  }

  function rrSeries(beats = 300) {
  if (!Number.isFinite(arguments[0]) || arguments[0] <= 0) throw new RangeError("HR must be a positive finite number");
    const rr = new Float32Array(beats);
    let phase = 0, t = 0, k = 0;
    while (k < beats) {
      phase += P.dt * modulation(t) / T0;
      t += P.dt;
      if (phase >= 1) { phase -= 1; rr[k++] = t; t = 0; }
      if (t > 5) break;
    }
    return rr;
  }

  function metrics(rr) {
    let mean = 0;
    for (let i = 0; i < rr.length; i++) mean += rr[i];
    mean /= Math.max(rr.length, 1);
    let sd = 0, rmssd = 0, nn50 = 0;
    for (let i = 0; i < rr.length; i++) sd += (rr[i] - mean) ** 2;
    for (let i = 1; i < rr.length; i++) {
      const d = rr[i] - rr[i - 1];
      rmssd += d * d;
      if (Math.abs(d) > 0.05) nn50++;
    }
    sd = Math.sqrt(sd / Math.max(rr.length, 1));
    rmssd = Math.sqrt(rmssd / Math.max(rr.length - 1, 1));
    return { meanRR: mean, SDNN: sd, RMSSD: rmssd, pNN50: nn50 / Math.max(rr.length - 1, 1) };
  }

  /* crude LF / HF power by band-limited variance of the RR series */
  function lfHf(rr) {
    let lf = 0, hf = 0, m = 0;
    for (let i = 0; i < rr.length; i++) m += rr[i];
    m /= rr.length;
    for (let i = 0; i < rr.length; i++) {
      const v = rr[i] - m;
      const t = i * T0;
      lf += v * Math.sin(2 * Math.PI * P.lfHz * t);
      hf += v * Math.sin(2 * Math.PI * P.hfHz * t);
    }
    lf = lf * lf / rr.length; hf = hf * hf / rr.length;
    return { lf, hf, ratio: lf / Math.max(hf, 1e-12) };
  }

  return { P, rrSeries, metrics, lfHf };
}

export default { HRV, mulberry32, createHRV };
