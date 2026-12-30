/* Human Atlas — intracellular Ca2+ wave adapter (educational only).

   Thin adapter over intracellular-ca-wave-engine.js (zero duplicate Ca2+
   code) exposing the oscillation frequency and peak amplitude.
 */
import { createCaWave } from '../function/patch15/intracellular-ca-wave-engine.js';

export function createCaWaveAdapter(opts = {}) {
  const core = createCaWave(opts);
  let t = 0, peaks = 0, lastPeak = -1e9, peakAmp = 0, prev = 0;

  function step(dt = 0.01) {
    t += dt;
    core.step(dt);
    const ci = core.ci;
    let mx = 0;
    for (let i = 0; i < ci.length; i++) if (ci[i] > mx) mx = ci[i];
    if (mx > prev && mx > 0.3) { if (t - lastPeak > 100) { peaks++; lastPeak = t; } peakAmp = Math.max(peakAmp, mx); }
    prev = mx;
    return { peakCalcium: mx, peakAmplitude: peakAmp, oscillationFrequency: peaks / Math.max(t / 1000, 1e-9), peakCount: peaks, t };
  }

  return { core, step };
}

export default { createCaWaveAdapter };
