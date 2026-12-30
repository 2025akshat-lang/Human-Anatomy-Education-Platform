/* Human Atlas — biphasic cartilage adapter (educational only).

   Thin adapter over cartilage-hyperelastic-engine.js (zero duplicate equations)
   exposing the fluid load-support fraction over time.
 */
import { createCartilageBiphasic } from './cartilage-hyperelastic-engine.js';

export function createBiphasicCartilageAdapter(opts = {}) {
  const core = createCartilageBiphasic(opts);
  function step(dt = 1) {
    const r = core.step(dt);
    const total = Math.max(r.totalStress, 1e-9);
    return { fluidLoadFraction: r.fluidPressure / total, solidStress: r.solidStress, fluidPressure: r.fluidPressure, totalStress: total };
  }
  return { core, step };
}

export default { createBiphasicCartilageAdapter };
