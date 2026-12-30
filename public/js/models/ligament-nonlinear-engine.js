/* Human Atlas — nonlinear ligament mechanics (educational only).

   Uniaxial fiber-bundle Fung / Holzapfel hyperelastic ligament: uncrimping toe
   region -> linear collagen stiffness -> high-strain damage softening, with
   strain-rate sensitivity and a loading–unloading hysteresis loop.
   Units: Pa, %, 1/s.
 */
import { holzapfel } from '../biomech-core.js';

export const LIGAMENT = {
  k1: 5e6, k2: 40,          // Holzapfel fiber parameters
  mu: 2e4, kappa: 1e5,
  damageStrain: 0.08,       // strain above which damage accumulates
  rateFactor: 0.15,         // strain-rate sensitivity
  maxStrain: 0.12,
  steps: 200,
};

export function createLigament(opts = {}) {
  const P = Object.assign({}, LIGAMENT, opts);
  let damage = 0;

  function stressAt(strain, rate = 1) {
    const F = [1 + strain, 0, 0, 0, 1 / Math.sqrt(Math.max(1e-6, 1 + strain)), 0, 0, 0, 1 / Math.sqrt(Math.max(1e-6, 1 + strain))];
    const h = holzapfel(F, { mu: P.mu, kappa: P.kappa, k1: P.k1, k2: P.k2, fiber: [1, 0, 0] });
    const rateScale = 1 + P.rateFactor * Math.log(Math.max(rate, 1e-6) + 1);
    if (strain > P.damageStrain) damage = Math.min(0.6, damage + (strain - P.damageStrain) * 3);
    return h.sigma[0] * rateScale * (1 - damage);
  }

  function loop() {
    const up = [], down = [];
    for (let i = 0; i <= P.steps; i++) {
      const s = P.maxStrain * i / P.steps;
      up.push({ strain: s, stress: stressAt(s, 10) });
    }
    for (let i = P.steps; i >= 0; i--) {
      const s = P.maxStrain * i / P.steps;
      down.push({ strain: s, stress: stressAt(s, 1) * 0.85 });
    }
    /* hysteresis area between the loading and unloading curves */
    let area = 0;
    for (let i = 1; i < up.length; i++) area += 0.5 * (up[i].stress + up[i - 1].stress) * (up[i].strain - up[i - 1].strain);
    let area2 = 0;
    for (let i = 1; i < down.length; i++) area2 += 0.5 * (down[i].stress + down[i - 1].stress) * (down[i].strain - down[i - 1].strain);
    return { loading: up, unloading: down, hysteresisArea: area - area2, damage };
  }

  return { P, stressAt, loop, get damage() { return damage; } };
}

export default { LIGAMENT, createLigament };
