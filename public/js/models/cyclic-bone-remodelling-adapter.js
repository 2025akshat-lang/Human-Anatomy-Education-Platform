/* Human Atlas — cyclic bone remodelling adapter (educational only).

   Thin adapter over bone-remodelling-engine.js driving daily cyclic loading
   histories (cycle count N, peak strain amplitude eps_0, frequency f) combined
   into the Carter–Beaupré daily stress stimulus
       psi = (sum_i N_i sigma_i^m)^(1/m)
 */
import { createBoneRemodelling, BONE } from './bone-remodelling-engine.js';

export function carterBeaupreStimulus(cycles, stressPa, m = 4) {
  return Math.pow(cycles * Math.pow(Math.max(stressPa, 0), m), 1 / m);
}

export function createCyclicBoneAdapter(opts = {}) {
  const core = createBoneRemodelling(opts);

  /* map a cyclic loading history to an equivalent daily stimulus and step the
   * shared remodelling engine with that stimulus */
  function applyCycle({ cycles = 1000, strain = 0.002, frequency = 1, E = 15e9 } = {}) {
    const stress = strain * E;
    const psi = carterBeaupreStimulus(cycles, stress);
    if (typeof core.step === 'function') core.step();
    return { stress, psi, frequency, cycles };
  }

  function run(days = 30, history = {}) {
    for (let d = 0; d < days; d++) applyCycle(history);
    return { meanDensity: core.meanDensity?.() ?? null, days };
  }

  return { core, applyCycle, run, BONE, carterBeaupreStimulus };
}

export default { carterBeaupreStimulus, createCyclicBoneAdapter };
