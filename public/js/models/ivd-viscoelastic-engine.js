/* Human Atlas — intervertebral disc viscoelasticity (educational only).

   Nucleus pulposus osmotic swelling pressure + fiber-reinforced annulus
   fibrosus with a Prony-series viscoelasticity: creep under sustained axial
   load, stress relaxation and diurnal fluid-loss height recovery.
   Units: Pa, m, s.
 */
import { createProny } from '../biomech-core.js';

export const IVD = {
  height0: 12e-3,          // m disc height
  area: 1.8e-3,            // m^2 cross-section
  E_annulus: 8e6,          // Pa
  osmoticP: 0.2e6,         // Pa nucleus swelling pressure
  load: 500,               // N sustained axial load
  branches: [{ g: 0.35, tau: 60 }, { g: 0.25, tau: 600 }],
  Ginf: 3e6,               // Pa equilibrium shear modulus
  dt: 5,                   // s
};

export function createIVDModel(opts = {}) {
  const P = Object.assign({}, IVD, opts);
  const prony = createProny(P.branches, P.Ginf);
  const S = { strain: 0, height: P.height0, t: 0 };
  const stress = P.load / P.area;

  function step(dt = P.dt) {
    /* creep compliance: strain grows toward the equilibrium value */
    const target = stress / (P.E_annulus);
    S.strain += dt * (target - S.strain) / 400;
    const sig = prony.update(S.strain, dt);
    S.height = P.height0 * (1 - S.strain);
    S.t += dt;
    return { strain: S.strain, height: S.height, stress: sig };
  }

  function creep(seconds = 8 * 3600) {
    const n = Math.round(seconds / P.dt);
    const trace = new Float32Array(n);
    for (let i = 0; i < n; i++) trace[i] = step().height;
    return { trace, diurnalHeightLoss: P.height0 - S.height };
  }

  /* unloading recovery (overnight) */
  function recover(seconds = 8 * 3600) {
    const n = Math.round(seconds / P.dt);
    for (let i = 0; i < n; i++) S.strain *= Math.exp(-P.dt / 400);
    return { recoveredHeight: P.height0 * (1 - S.strain) };
  }

  return { P, S, step, creep, recover, prony };
}

export default { IVD, createIVDModel };
