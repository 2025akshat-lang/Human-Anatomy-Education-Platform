/* Human Atlas — active-strain cardiac mechanics (educational only).

   Multiplicative active-strain formulation  F = F_e * F_a  with shortening
   along the fibre direction (gamma_f < 0) and isochoric transverse expansion
   1 / sqrt(1 + gamma_f).  Units: dimensionless, Pa.
 */
import { mat3Mul, det3 } from '../biomech-core.js';

export const AS = { gammaMax: 0.15, T: 0.8, mu: 5e3, kappa: 1e5 };

export function activeStrainTensor(gamma) {
  const lf = 1 + gamma;
  const lt = 1 / Math.sqrt(Math.max(lf, 1e-6));
  return [lf, 0, 0, 0, lt, 0, 0, 0, lt];
}

export function createActiveStrainCardiac(opts = {}) {
  const P = Object.assign({}, AS, opts);
  const S = { t: 0, gamma: 0, J: 1, stress: 0 };
  function step(dt = 0.01) {
    S.t += dt;
    const ph = (S.t % P.T) / P.T;
    S.gamma = -P.gammaMax * Math.pow(Math.sin(Math.PI * ph), 2);
    const Fa = activeStrainTensor(S.gamma);
    const Fe = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const F = mat3Mul(Fe, Fa);
    S.J = det3(F);
    S.stress = P.mu * (1 - Math.pow(Math.min(1, 1 + S.gamma), 2));
    return { gamma: S.gamma, fiberStretch: 1 + S.gamma, J: S.J, activeStress: S.stress, t: S.t };
  }
  return { P, S, step, activeStrainTensor };
}

export default { AS, activeStrainTensor, createActiveStrainCardiac };
