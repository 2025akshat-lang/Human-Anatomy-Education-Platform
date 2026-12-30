/* Human Atlas — bone growth-and-remodelling adapter (educational only).

   Thin adapter over bone-remodelling-engine.js (zero duplicate equations)
   exposing the net apposition vs resorption flux.
 */
import { createBoneRemodelling } from './bone-remodelling-engine.js';

export function createBoneGRAdapter(opts = {}) {
  const core = createBoneRemodelling(opts);
  function step(dt = 1) {
    if (typeof core.step === 'function') core.step();
    let ob = 0, oc = 0;
    if (core.OB) for (let i = 0; i < core.OB.length; i++) ob += core.OB[i];
    if (core.OC) for (let i = 0; i < core.OC.length; i++) oc += core.OC[i];
    return { apposition: ob, resorption: oc, netFlux: ob - oc, meanDensity: typeof core.meanDensity === 'function' ? core.meanDensity() : 0 };
  }
  return { core, step };
}

export default { createBoneGRAdapter };
