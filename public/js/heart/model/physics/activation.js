import { logistic } from '../math/logistic.js';

/* Normalised activation e(phase) in [0,1], where phase is the position inside
   the cardiac cycle as a fraction in [0, 1).

   Product of two logistics: fast rise, broad plateau, slow fall. The shape
   matters -- a symmetric cosine collapses ejection the moment the peak passes
   and pushes the mitral valve open ~0.28 s late.

   Working in phase rather than seconds is what lets the whole cycle stretch
   and shrink correctly when heart rate changes. */
export function activation(phase, env) {
  let rt = phase - env.on;
  if (rt < 0) rt += 1;
  if (rt >= 1) rt -= 1;
  /* wrap in the middle of the resting period, so the rise before `on` is kept
     and e does not step from 0 to 0.5 */
  if (rt > env.duration + (1 - env.duration) / 2) rt -= 1;
  return logistic(rt / env.wOn) * logistic((env.duration - rt) / env.wOff);
}
