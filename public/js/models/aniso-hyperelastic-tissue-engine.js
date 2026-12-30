/* Human Atlas — Gasser–Ogden–Holzapfel anisotropic tissue (educational only).

   Two-fibre-family GOH hyperelastic evaluator with fibre dispersion
   kappa in [0, 1/3] and the strict J = det(F) > 0.05 guard.
   Units: Pa, dimensionless.
 */
import { mat3Mul, det3, safeDet } from '../biomech-core.js';

export const GOH = {
  a: 3.0e5, b: 4.0, a4: 1.0e6, b4: 15.0,
  kappa: 0.1,                 // fibre dispersion [0, 1/3]
  beta: 35 * Math.PI / 180,   // fibre family angle
  kappaVol: 1e6,
};

/* GOH strain energy for the (I1, I4f, I4s) invariants */
export function gohEnergy(F, P = GOH) {
  const J = safeDet(F);
  const C = mat3Mul([F[0], F[3], F[6], F[1], F[4], F[7], F[2], F[5], F[8]], F);
  const I1 = C[0] + C[4] + C[8];
  const cb = Math.cos(P.beta), sb = Math.sin(P.beta);
  /* fibre directions in the reference configuration */
  const f1 = [cb, sb, 0], f2 = [cb, -sb, 0];
  const quad = (u) => u[0] * (C[0] * u[0] + C[1] * u[1] + C[2] * u[2]) + u[1] * (C[3] * u[0] + C[4] * u[1] + C[5] * u[2]) + u[2] * (C[6] * u[0] + C[7] * u[1] + C[8] * u[2]);
  const I4 = quad(f1), I6 = quad(f2);
  /* dispersion-weighted fibre invariant: kappa I1 + (1 - 3 kappa) I4 */
  const E4 = P.kappa * I1 + (1 - 3 * P.kappa) * I4;
  const E6 = P.kappa * I1 + (1 - 3 * P.kappa) * I6;
  const W = (P.a / (2 * P.b)) * (Math.exp(Math.min(40, P.b * (I1 - 3))) - 1)
    + (P.a4 / (2 * P.b4)) * (Math.exp(Math.min(40, P.b4 * Math.pow(Math.max(0, E4 - 1), 2))) - 1)
    + (P.a4 / (2 * P.b4)) * (Math.exp(Math.min(40, P.b4 * Math.pow(Math.max(0, E6 - 1), 2))) - 1)
    + 0.5 * P.kappaVol * Math.pow(J - 1, 2);
  return { W, J, I1, I4, I6 };
}

export function createGOH(opts = {}) {
  const P = Object.assign({}, GOH, opts);
  const S = { stretch: 1.0, W: 0, J: 1, t: 0 };
  function step(dt = 0.01) {
    /* uniaxial stretch cycle with isochoric transverse contraction */
    S.t += dt;
    S.stretch = 1 + 0.15 * Math.sin(S.t);
    const l = S.stretch, lt = 1 / Math.sqrt(Math.max(l, 1e-6));
    const F = [l, 0, 0, 0, lt, 0, 0, 0, lt];
    const r = gohEnergy(F, P);
    S.W = r.W; S.J = det3(F);
    return { stretch: S.stretch, strainEnergy: r.W, J: S.J, I4: r.I4, I6: r.I6, t: S.t };
  }
  return { P, S, step, gohEnergy: (F) => gohEnergy(F, P) };
}

export default { GOH, gohEnergy, createGOH };
