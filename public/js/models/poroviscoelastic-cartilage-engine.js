/* Human Atlas — poroviscoelastic cartilage (educational only).

   Combined intrinsic solid-matrix Prony viscoelasticity plus Darcy interstitial
   fluid exudation: flow-dependent and flow-independent relaxation curves.
   Units: Pa, s.
 */
import { createProny } from '../biomech-core.js';

export const PVC = {
  E: 0.6e6, branches: [{ g: 0.3, tau: 5 }, { g: 0.2, tau: 50 }],
  permeability: 1e-15, viscosity: 1e-3, thickness: 2e-3,
  strain: 0.1, dt: 0.1,
};

export function createPoroviscoelasticCartilage(opts = {}) {
  const P = Object.assign({}, PVC, opts);
  const prony = createProny(P.branches, P.E);
  const S = { t: 0, strain: 0, fluidP: 0, solidStress: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    S.strain = Math.min(P.strain, S.strain + 0.01 * dt);
    const k = P.permeability / P.viscosity;
    const drained = P.E * S.strain;
    /* fluid pressure relaxes by Darcy exudation, the solid by Prony relaxation */
    S.fluidP += dt * (-S.fluidP * k * 1e9 + drained * 0.05);
    S.solidStress = prony.update(S.strain, dt);
    return { strain: S.strain, solidStress: S.solidStress, fluidPressure: Math.max(0, S.fluidP), totalStress: S.solidStress + Math.max(0, S.fluidP), t: S.t };
  }
  return { P, S, step };
}

export default { PVC, createPoroviscoelasticCartilage };
