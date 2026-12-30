/* Human Atlas — visual acuity from optics (educational only).

   Diffraction-limited + Seidel defocus optical modulation transfer function
   MTF(f) intersected with a neural contrast sensitivity function (CSF) to give
   the cutoff spatial frequency and the logMAR equivalent.  Units: cycles/deg,
   mm pupil, D, logMAR.
 */
export const ACUITY = {
  pupil: 3.0,              // mm pupil diameter
  defocus: 0.0,            // D Seidel defocus
  wavelength: 555e-9,      // m
  csfPeak: 4.0,            // cycles/deg peak of the neural CSF
  csfCutoff: 60,           // cycles/deg
};

export function mtf(f, p = ACUITY) {
  const lambda = p.wavelength;
  const D = p.pupil * 1e-3;
  const fCut = D / lambda;                       // cycles/rad diffraction cutoff
  const fRad = f * (Math.PI / 180);              // cycles/deg -> cycles/rad
  const x = fRad / Math.max(fCut, 1e-9);
  const diffraction = x >= 1 ? 0 : (2 / Math.PI) * (Math.acos(x) - x * Math.sqrt(1 - x * x));
  const defocusPhase = Math.PI * p.defocus * Math.pow(D, 2) * fRad * fRad / (2 * lambda);
  const defocusMtf = Math.abs(Math.cos(defocusPhase));
  return Math.max(0, diffraction * defocusMtf);
}

export function csf(f, p = ACUITY) {
  const x = f / p.csfPeak;
  return Math.max(0, (1 + x) * Math.exp(-x)) * Math.max(0, 1 - f / p.csfCutoff);
}

export function cutoff(p = ACUITY) {
  for (let f = 0.1; f < 120; f += 0.1) {
    if (mtf(f, p) * csf(f, p) < 0.05) return f;
  }
  return 120;
}

export function logMAR(p = ACUITY) {
  const c = cutoff(p);
  /* 30 cycles/deg ~ 20/20 (logMAR 0) */
  return Math.log10(30 / Math.max(c, 1e-6));
}

export function createVisualAcuity(opts = {}) {
  const P = Object.assign({}, ACUITY, opts);
  return { P, mtf: (f) => mtf(f, P), csf: (f) => csf(f, P), cutoff: () => cutoff(P), logMAR: () => logMAR(P) };
}

export default { ACUITY, mtf, csf, cutoff, logMAR, createVisualAcuity };
