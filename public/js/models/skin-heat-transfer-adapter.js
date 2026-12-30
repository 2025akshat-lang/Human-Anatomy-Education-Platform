/* Human Atlas — layered skin heat transfer adapter (educational only).

   Thin 1D layered (epidermis, dermis, fat, muscle) adapter over the shared
   bioheat-mass-engine core exposing depth temperature profiles and heat flux.
 */
import { createBioheat, BIO } from './bioheat-mass-engine.js';

export function createSkinHeatAdapter(opts = {}) {
  const bio = createBioheat(opts);
  const Nz = bio.Nz, dz = bio.dz;

  function depthProfile() {
    const out = new Array(Nz);
    for (let i = 0; i < Nz; i++) out[i] = { depth_mm: i * dz * 1000, T_C: bio.T[i] - 273.15 };
    return out;
  }

  /* conductive heat flux q = -k dT/dz (W/m^2) at each depth */
  function heatFlux() {
    const q = new Float32Array(Nz);
    for (let i = 1; i < Nz - 1; i++) q[i] = -bio.k[i] * (bio.T[i + 1] - bio.T[i - 1]) / (2 * dz);
    return q;
  }

  return { bio, Nz, dz, step: (dt) => bio.step(dt), runToSteady: (n) => bio.runToSteady(n),
    depthProfile, heatFlux, skinC: bio.skinC, coreC: bio.coreC, evaporation: bio.evaporation, BIO };
}

export default { createSkinHeatAdapter };
