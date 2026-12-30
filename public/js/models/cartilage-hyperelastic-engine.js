/* Human Atlas — biphasic articular cartilage (educational only).

   Mow-style biphasic layer: hyperelastic Neo-Hookean solid matrix coupled to
   interstitial fluid pressurisation (Darcy exudation under confined /
   unconfined compression) — high instantaneous load support followed by slow
   relaxation.  Units: Pa, m, s.
 */
import { neoHookean } from '../biomech-core.js';

export const CARTILAGE = {
  thickness: 2e-3,         // m
  E: 0.5e6, nu: 0.15,
  kPermeability: 1e-15,    // m^4/(N·s) Darcy permeability
  fluidViscosity: 1e-3,    // Pa·s
  strainRate: 0.01,        // 1/s applied compression rate
  dt: 1,
};

export function createCartilageBiphasic(opts = {}) {
  const P = Object.assign({}, CARTILAGE, opts);
  const S = { strain: 0, fluidPressure: 0, t: 0 };

  function step(dt = P.dt) {
    S.strain = Math.min(0.5, S.strain + P.strainRate * dt);
    const F = [1 - S.strain, 0, 0, 0, 1 + 0.5 * S.strain, 0, 0, 0, 1 + 0.5 * S.strain];
    const nh = neoHookean(F, P.E / (2 * (1 + P.nu)), P.E / (3 * (1 - 2 * P.nu)));
    const solidStress = Math.abs(nh.sigma[0]);
    /* Darcy fluid pressure relaxation: p_f decays as fluid exudes */
    const k = P.kPermeability / P.fluidViscosity;
    S.fluidPressure += dt * (-S.fluidPressure * k * 1e9 + solidStress * 0.01);
    S.fluidPressure = Math.max(0, S.fluidPressure);
    S.t += dt;
    return { solidStress, fluidPressure: S.fluidPressure, totalStress: solidStress + S.fluidPressure };
  }

  function run(seconds = 600) {
    const n = Math.round(seconds / P.dt);
    const trace = new Float32Array(n);
    for (let i = 0; i < n; i++) trace[i] = step().totalStress;
    return trace;
  }

  return { P, S, step, run };
}

export default { CARTILAGE, createCartilageBiphasic };
