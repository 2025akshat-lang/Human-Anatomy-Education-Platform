/* Human Atlas — astrocyte–neuron glutamate cycle (educational only).
   EAAT uptake -> glutamine synthetase -> neuronal glutaminase recycling. Units: uM. */
export const GLU_CYCLE = { synaptic: 1, astrocyte: 0.1, glutamine: 0.5, dt: 0.01 };
export function createGlutamateCycle(opts = {}) {
  const P = Object.assign({}, GLU_CYCLE, opts);
  const S = { synaptic: P.synaptic, astrocyte: P.astrocyte, glutamine: P.glutamine, t: 0 };
  function step(dt = P.dt) {
    const uptake = 0.5 * S.synaptic;                 // EAAT2
    const gs = 0.3 * S.astrocyte;                     // glutamine synthetase
    const gln = 0.3 * S.glutamine;                    // neuronal glutaminase
    S.synaptic = Math.max(0, S.synaptic + dt * (gln - uptake));
    S.astrocyte += dt * (uptake - gs);
    S.glutamine += dt * (gs - gln);
    S.t += dt;
    return { synapticGlutamate: S.synaptic, astrocyteGlutamate: S.astrocyte, glutamine: S.glutamine, t: S.t };
  }
  return { P, S, step };
}
export default { GLU_CYCLE, createGlutamateCycle };
