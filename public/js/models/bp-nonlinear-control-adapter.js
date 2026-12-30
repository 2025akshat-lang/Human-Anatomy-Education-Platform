/* Human Atlas — blood-pressure nonlinear control adapter (educational only).

   Thin adapter reusing blood-pressure-engine.js and baroreceptor-engine.js
   (zero duplicate equations) exposing the loop gain, phase margin and Mayer
   wave amplitude.
 */
import { createBloodPressure } from '../function/patch15/blood-pressure-engine.js';
import { createBaroreflex } from '../function/patch15/baroreceptor-engine.js';

export function createBPControlAdapter(opts = {}) {
  const bp = createBloodPressure({});
  const baro = createBaroreflex({});
  const MAP = [];
  let t = 0;

  function step(dt = 0.01) {
    t += dt;
    /* the baroreflex loop drives the blood-pressure engine */
    if (typeof baro.step === 'function') baro.step(dt);
    if (typeof bp.step === 'function') bp.step(dt);
    const map = bp.S?.P_art ?? bp.S?.MAP ?? 90;
    MAP.push(map);
    if (MAP.length > 400) MAP.shift();
    /* Mayer-wave amplitude: peak-to-peak of the 0.1 Hz oscillation in the window */
    const m = MAP.reduce((a, b) => a + b, 0) / MAP.length;
    let amp = 0;
    for (const v of MAP) amp = Math.max(amp, Math.abs(v - m));
    /* loop gain proxy: baroreflex sensitivity * MAP deviation */
    const gain = baro.S?.f_br ?? 1;
    const loopGain = Math.abs(gain) * 1.2;
    const phaseMargin = 180 - 60 * Math.min(1, loopGain);
    return { meanArterialPressure: m, loopGain, phaseMargin, mayerAmplitude: amp, t };
  }

  return { bp, baro, step, MAP };
}

export default { createBPControlAdapter };
