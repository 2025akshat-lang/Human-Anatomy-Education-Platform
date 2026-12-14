import { CONFIG } from '../config.js';

/* Sinoatrial node membrane potential, as a function of cycle phase.

   Phase 4 is the spontaneous depolarisation ("funny current" If, plus T-type
   calcium) that carries the cell from about -60 mV up to the -40 mV
   threshold. Phase 0 is the upstroke, driven by L-type calcium -- not sodium,
   which is what makes the SA node a slow-response cell.

   Returns millivolts. */
export function saNodePotential(phase) {
  const c = CONFIG.conduction;
  const fire = c.saFire;

  if (phase < fire) {
    return -60 + 20 * (phase / fire);
  }

  const dt = phase - fire;
  const up = 0.0048, down = 0.0240;
  if (dt < up) return -40 + 50 * (dt / up);
  if (dt < down) return 10 - 70 * ((dt - up) / (down - up));
  return -60;
}

/* Firing rate in beats per minute that the SA node is currently driving.
   This is the number the autonomic system actually modulates. */
export function saNodeRate(sympathetic, parasympathetic, base) {
  return base * (1 + 0.35 * sympathetic - 0.25 * parasympathetic);
}
