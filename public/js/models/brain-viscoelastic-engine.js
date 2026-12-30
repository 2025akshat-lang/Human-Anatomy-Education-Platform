/* Human Atlas — viscoelastic brain parenchyma (educational only).

   Nonlinear Ogden + multi-branch Prony-series shear-viscoelastic model
   (low shear modulus ~1–3 kPa) computing the maximum principal strain (MPS)
   and strain rate under transient rotational shear pulses.  Units: Pa, 1/s.
 */
import { ogden, createProny } from '../biomech-core.js';

export const BRAIN = {
  mu: 1500, alpha: 1.5, kappa: 1e5,     // Ogden shear parameters (Pa)
  branches: [{ g: 0.25, tau: 0.5 }, { g: 0.15, tau: 5 }],
  pulseAmplitude: 0.05,                  // shear strain
  pulseDuration: 0.02,                   // s
  dt: 1e-4,
};

export function createBrainViscoelastic(opts = {}) {
  const P = Object.assign({}, BRAIN, opts);
  const prony = createProny(P.branches, P.mu);
  let gamma = 0, rate = 0, t = 0;

  function step(dt = P.dt) {
    const pulse = t < P.pulseDuration ? Math.sin(Math.PI * t / P.pulseDuration) : 0;
    gamma = P.pulseAmplitude * pulse;
    rate = P.pulseAmplitude * Math.PI / P.pulseDuration * Math.cos(Math.PI * t / P.pulseDuration);
    const F = [1, gamma, 0, 0, 1, 0, 0, 0, 1];
    const o = ogden(F, P.mu, P.alpha, P.kappa);
    const sig = prony.update(gamma, dt);
    t += dt;
    return { gamma, rate, stress: sig, ogdenW: o.W, mps: Math.max(0, gamma) };
  }

  function run() {
    const n = Math.round(P.pulseDuration * 4 / P.dt);
    const trace = new Float32Array(n);
    let peakStrain = 0, peakRate = 0;
    for (let i = 0; i < n; i++) {
      const r = step();
      trace[i] = r.stress;
      peakStrain = Math.max(peakStrain, r.mps);
      peakRate = Math.max(peakRate, Math.abs(r.rate));
    }
    return { trace, peakStrain, peakStrainRate: peakRate };
  }

  return { P, step, run };
}

export default { BRAIN, createBrainViscoelastic };
