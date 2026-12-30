/* Human Atlas — visco-hyperelastic brain parenchyma (educational only).

   Coupled Ogden hyperelastic + multi-branch finite-strain Prony viscoelastic
   shear model under transient rotational shear pulses.  Units: Pa, s.
 */
import { ogden, createProny } from '../biomech-core.js';

export const VHB = {
  mu: 1500, alpha: 1.6, kappa: 1e5,
  branches: [{ g: 0.3, tau: 0.4 }, { g: 0.2, tau: 4.0 }],
  pulseAmp: 0.06, pulseDur: 0.02, dt: 1e-4,
};

export function createViscoHyperelasticBrain(opts = {}) {
  const P = Object.assign({}, VHB, opts);
  const prony = createProny(P.branches, P.mu);
  const S = { t: 0, gamma: 0, stress: 0, rate: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    const pulse = S.t < P.pulseDur ? Math.sin(Math.PI * S.t / P.pulseDur) : 0;
    S.gamma = P.pulseAmp * pulse;
    S.rate = P.pulseAmp * Math.PI / P.pulseDur * Math.cos(Math.PI * S.t / P.pulseDur);
    const F = [1, S.gamma, 0, 0, 1, 0, 0, 0, 1];
    const o = ogden(F, P.mu, P.alpha, P.kappa);
    S.stress = prony.update(S.gamma, dt);
    return { shearStrain: S.gamma, shearRate: S.rate, stress: S.stress, ogdenEnergy: o.W, t: S.t };
  }
  return { P, S, step, prony };
}

export default { VHB, createViscoHyperelasticBrain };
