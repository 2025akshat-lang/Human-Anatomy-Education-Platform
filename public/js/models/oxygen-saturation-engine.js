/* Human Atlas — pulse-oximetry SpO2 from the dual-wavelength ratio (educational only).

   Beer–Lambert two-wavelength (660 nm red, 940 nm infrared) pulsatile
   ratio-of-ratios  R = (AC_red / DC_red) / (AC_ir / DC_ir)  mapped to an
   estimated SpO2 with an optional motion-artifact perturbation.
   Units: dimensionless, %.
 */
export const OXIM = {
  R: 1.0,
  motionAmp: 0.0,        // 0..1 motion artefact strength
  motionHz: 1.2,
  seed: 12345,
  dt: 0.01,              // s
};

/* empirical calibration (linear segment of the oxymetry curve) */
export function spo2FromR(R) { return Math.max(60, Math.min(100, 110 - 25 * R)); }

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createOximeter(opts = {}) {
  const P = Object.assign({}, OXIM, opts);
  const rng = mulberry32(P.seed);
  let t = 0;

  function step(dt = P.dt) {
    const puls = Math.sin(2 * Math.PI * 1.2 * t);
    const motion = P.motionAmp * Math.sin(2 * Math.PI * P.motionHz * t) * (0.5 + rng() * 0.5);
    const acRed = 0.01 * puls * (1 + 0.05 * motion);
    const acIr = 0.005 * puls * (1 - 0.05 * motion);
    const dcRed = 1.0 + 0.02 * motion, dcIr = 1.0;
    /* guard the ratio-of-ratios division: acIr crosses zero at the start of
       each pulse, so a non-finite ratio falls back to the previous valid R */
    const denom = acIr / dcIr;
    const Rraw = Math.abs(denom) > 1e-12 ? (acRed / dcRed) / denom : 1.0;
    const R = Number.isFinite(Rraw) ? Math.max(0.3, Math.min(2, Rraw)) : 1.0;
    t += dt;
    return { R, SpO2: spo2FromR(R) };
  }

  return { P, step, spo2: (R) => spo2FromR(R) };
}

export default { OXIM, spo2FromR, createOximeter };
