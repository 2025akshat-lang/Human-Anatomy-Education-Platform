import { CONFIG } from '../config.js';

/* Sarcomere length and developed tension.

   Sarcomere length is mapped from ventricular volume by cube root -- a
   chamber is roughly a sphere, so volume scales as length cubed. Calibrated
   so end-diastole sits near 2.2 um and end-systole near 1.7 um, which is the
   physiological working range.

   The force-length relation is the classic ascending limb: tension rises with
   stretch up to about 2.2 um (optimal overlap of actin and myosin), then
   falls off as the filaments are pulled too far apart to bind. */
export function sarcomereLength(volumeLv) {
  const C = CONFIG;
  const ratio = Math.max(0.05, volumeLv) / 120;
  const len = 2.20 * Math.cbrt(ratio);
  return Math.min(C.sarcomere.max, Math.max(C.sarcomere.min, len));
}

/* Normalised force-length factor, 0..1, peaking at 2.2 um. */
export function forceLengthFactor(length) {
  const optimal = 2.20;
  const width = 0.45;
  const x = (length - optimal) / width;
  return Math.exp(-0.5 * x * x);
}

/* Developed tension in kPa, given the bound cross-bridge fraction. */
export function tension(boundFraction, length) {
  const C = CONFIG;
  return C.sarcomere.maxTension * boundFraction * forceLengthFactor(length);
}
