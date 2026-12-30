/* Human Atlas — skeletal muscle force adapter (educational only).

   Thin adapter over skeletal-muscle-engine.js exposing Henneman motor-unit
   recruitment, rate coding and fatigue envelopes.
 */
import { createSkeletalMuscle, MUSCLE, forceLength, hillForceVelocity } from './skeletal-muscle-engine.js';

export function createMuscleForceAdapter(opts = {}) {
  const core = createSkeletalMuscle(opts);

  function recruitment(excitation = 1) {
    const out = [];
    const n = opts.nUnits ?? 20;
    for (let i = 0; i < n; i++) {
      const thr = i / n;
      out.push({ unit: i, threshold: thr, active: excitation > thr,
        force: excitation > thr ? core.isometricForce?.(1) ?? 1 : 0 });
    }
    return out;
  }

  function rateCoding(freqHz = 20) {
    /* fusion: force rises with stimulation frequency toward tetanus */
    const f = 1 - Math.exp(-freqHz / 25);
    return { freqHz, fusion: f, force: (core.isometricForce?.(1) ?? 1) * f };
  }

  function fatigueEnvelope(seconds = 60, n = 30) {
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.exp(-(seconds * i / n) / 45);
    return out;
  }

  return { core, recruitment, rateCoding, fatigueEnvelope, MUSCLE, forceLength, hillForceVelocity };
}

export default { createMuscleForceAdapter };
