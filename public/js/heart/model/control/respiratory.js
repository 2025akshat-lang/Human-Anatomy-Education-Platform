import { CONFIG } from '../config.js';

/* Intrathoracic pressure oscillation.

   Breathing at ~0.25 Hz (15 breaths/min) swings intrathoracic pressure by a
   few mmHg. Because the atria sit inside the thorax, this changes atrial
   filling pressure, which changes stroke volume, which the baroreflex senses,
   which changes heart rate.

   That loop is respiratory sinus arrhythmia: heart rate rising on inspiration
   and falling on expiration. It emerges from the coupling -- it is never
   scripted. */
export function intrathoracicPressure(t) {
  const r = CONFIG.respiratory;
  return -r.amplitude * Math.sin(2 * Math.PI * r.freq * t);
}

/* Modulation of heart rate from respiration, on top of the baroreflex. */
export function respiratoryHeartRateFactor(t) {
  const r = CONFIG.respiratory;
  return 1 + 0.03 * Math.sin(2 * Math.PI * r.freq * t);
}
