/* Human Atlas — transmural myocardial stress adapter (educational only).

   Thin adapter over myocardial-deformation-engine.js exposing transmural
   fiber, sheet and circumferential Cauchy stress distributions
   (endocardium -> mid-wall -> epicardium).
 */
import * as Myo from './myocardial-deformation-engine.js';

export function createMyocardialStressAdapter(opts = {}) {
  const core = (Myo.createMyocardialDeformation ?? Myo.default?.createMyocardialDeformation ?? (() => ({})))(opts);
  const layers = opts.layers ?? ['endocardium', 'mid-wall', 'epicardium'];

  function transmural() {
    const out = [];
    for (let i = 0; i < layers.length; i++) {
      const f = i / Math.max(layers.length - 1, 1);           // 0 = endo, 1 = epi
      let sigma = null;
      if (typeof core.stressAt === 'function') sigma = core.stressAt(f);
      else if (typeof core.cauchyStress === 'function') sigma = core.cauchyStress(f);
      out.push({ layer: layers[i], depth: f, fiber: sigma?.fiber ?? sigma?.[0] ?? null,
        sheet: sigma?.sheet ?? sigma?.[1] ?? null, circumferential: sigma?.circ ?? sigma?.[2] ?? null });
    }
    return out;
  }

  return { core, layers, transmural, MODULE: Object.keys(Myo) };
}

export default { createMyocardialStressAdapter };
