/* Human Atlas — arterial wall hyperelastic adapter (educational only).

   Thin adapter over vascular-wall-biomechanics-engine.js exposing the HGO
   media / adventitia stress–stretch curves and the Chuong–Fung opening-angle
   residual-stress homogenisation.
 */
import * as Wall from './vascular-wall-biomechanics-engine.js';

export function createArterialWallAdapter(opts = {}) {
  const core = (Wall.createVascularWall ?? Wall.default?.createVascularWall ?? (() => ({})))(opts);

  function stressStretch(layer = 'media') {
    if (typeof core.stressStretch === 'function') return core.stressStretch(layer);
    if (typeof core.hgoCurve === 'function') return core.hgoCurve(layer);
    return [];
  }

  function openingAngle() {
    if (typeof core.openingAngle === 'function') return core.openingAngle();
    return opts.openingAngle ?? (160 * Math.PI / 180);
  }

  return { core, stressStretch, openingAngle, MODULE: Object.keys(Wall) };
}

export default { createArterialWallAdapter };
