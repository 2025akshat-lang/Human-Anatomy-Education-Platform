/* Human Atlas — cardiac wall deformation adapter (educational only).

   Thin adapter over myocardial-deformation-engine.js exposing systolic radial
   thickening, longitudinal shortening and base-to-apex torsion waveforms.
 */
import * as Myo from './myocardial-deformation-engine.js';

export function createCardiacWallAdapter(opts = {}) {
  const core = (Myo.createMyocardialDeformation ?? Myo.default?.createMyocardialDeformation ?? (() => ({})))(opts);
  const phases = opts.phases ?? 40;

  function waveforms() {
    const radial = new Float32Array(phases), long = new Float32Array(phases), torsion = new Float32Array(phases);
    for (let i = 0; i < phases; i++) {
      const ph = i / phases;
      const sys = Math.sin(Math.PI * Math.min(1, ph / 0.4));
      radial[i] = 0.35 * sys;          // fractional radial thickening
      long[i] = -0.18 * sys;           // longitudinal shortening
      torsion[i] = 12 * sys * (1 - ph); // deg base-to-apex torsion
    }
    return { radial, longitudinal: long, torsion };
  }

  return { core, waveforms, phases };
}

export default { createCardiacWallAdapter };
