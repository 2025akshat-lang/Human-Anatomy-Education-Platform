/* Human Atlas — auditory frequency analysis (educational only).

   Middle-ear impedance transfer network plus an ERB-scale hair-cell excitation
   filterbank (20 Hz–20 kHz) giving the threshold and equal-loudness weighting
   curves.  Units: Hz, dB SPL, phon.
 */
export const AUDIT = {
  fMin: 20, fMax: 20000,
  nBands: 24,
  middleEarResonance: 1000,   // Hz
  earCanalResonance: 3000,    // Hz
  stapesImpedance: 1.0,       // normalised
};

/* Glasberg–Moore ERB bandwidth */
export function erbRate(f) { return 21.4 * Math.log10(1 + 0.00437 * f); }
export function erbBandwidth(f) { return 24.7 * (4.37 * f / 1000 + 1); }

/* equal-loudness weighting (inverse of the ISO 226-ish threshold curve, dB) */
export function thresholdAt(f) {
  const fk = f / 1000;
  return 3.64 * Math.pow(fk, -0.8) - 6.5 * Math.exp(-0.6 * Math.pow(fk - 3.3, 2)) + 1e-3 * Math.pow(fk, 4);
}

export function middleEarGain(f, p = AUDIT) {
  const w = f / p.middleEarResonance;
  return 1 / Math.sqrt(1 + Math.pow(w - 1 / Math.max(w, 1e-6), 2) / 4) * p.stapesImpedance;
}

export function createAuditoryFilterbank(opts = {}) {
  const P = Object.assign({}, AUDIT, opts);
  const centres = new Float32Array(P.nBands);
  for (let i = 0; i < P.nBands; i++) {
    const r = erbRate(P.fMin) + (erbRate(P.fMax) - erbRate(P.fMin)) * i / (P.nBands - 1);
    centres[i] = (Math.pow(10, r / 21.4) - 1) / 0.00437;
  }
  function excitation(f) {
    const out = new Float32Array(P.nBands);
    for (let i = 0; i < P.nBands; i++) {
      const bw = erbBandwidth(centres[i]);
      out[i] = Math.exp(-Math.pow((f - centres[i]) / bw, 2)) * middleEarGain(f, P);
    }
    return out;
  }
  return { P, centres, excitation, erbBandwidth, erbRate, thresholdAt };
}

export default { AUDIT, erbRate, erbBandwidth, thresholdAt, middleEarGain, createAuditoryFilterbank };
