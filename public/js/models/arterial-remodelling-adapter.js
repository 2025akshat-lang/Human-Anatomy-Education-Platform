/* Human Atlas — arterial remodelling adapter (educational only).

   Thin adapter over vascular-remodelling-engine.js (zero duplicate equations)
   exposing the elastin-to-collagen stress transfer ratio.
 */
import { createVascularRemodelling } from './vascular-remodelling-engine.js';

export function createArterialRemodellingAdapter(opts = {}) {
  const core = createVascularRemodelling(opts);
  function step(dt = 60) {
    const r = core.step(dt);
    const elastinStress = r.sigma * Math.max(r.elastin, 1e-6);
    const collagenStress = r.sigma * r.collagen;
    return { sigmaTheta: r.sigma, tauWall: r.tau, elastin: r.elastin, collagen: r.collagen,
      elastinToCollagen: elastinStress / Math.max(collagenStress, 1e-9), radius: r.r, thickness: r.h };
  }
  return { core, step };
}

export default { createArterialRemodellingAdapter };
