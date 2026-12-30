/* Human Atlas — nonlinear elasticity PDE (educational only).

   2D total-Lagrangian Neo-Hookean finite-strain equilibrium PDE on a 16 x 16
   grid solved by damped dynamic relaxation with the strict J = det(F) > 0.05
   guard and stored strain energy.  Units: Pa, m.
 */
import { det3, safeDet } from '../biomech-core.js';

export const NEPDE = { N: 16, mu: 1.0e4, kappa: 1.0e5, dt: 0.005, damping: 0.05, load: 2e3 };

export function createNonlinearElasticity(opts = {}) {
  const P = Object.assign({}, NEPDE, opts);
  const N = P.N;
  const ux = new Float64Array(N * N), uy = new Float64Array(N * N);   // displacement
  const vx = new Float64Array(N * N), vy = new Float64Array(N * N);   // velocity
  const S = { t: 0, energy: 0, Jmin: 1, maxDisp: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    let energy = 0, jmin = 1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      /* deformation gradient from the local displacement gradient */
      const dxu = x < N - 1 ? ux[i + 1] - ux[i] : 0;
      const dyu = y < N - 1 ? ux[i + N] - ux[i] : 0;
      const dxv = x < N - 1 ? uy[i + 1] - uy[i] : 0;
      const dyv = y < N - 1 ? uy[i + N] - uy[i] : 0;
      const F = [1 + dxu, dyu, 0, dxv, 1 + dyv, 0, 0, 0, 1];
      const J = det3(F);
      if (!Number.isFinite(J) || J < 0.05) continue;
      jmin = Math.min(jmin, J);
      /* Neo-Hookean energy + the elastic force (damped dynamic relaxation) */
      const W = 0.5 * P.mu * (F[0] * F[0] + F[1] * F[1] + F[3] * F[3] + F[4] * F[4] - 2 - 2 * Math.log(J)) + 0.5 * P.kappa * Math.pow(J - 1, 2);
      energy += W;
      const fx = -P.mu * (dxu + dxv * 0.5) - P.kappa * (J - 1);
      const fy = -P.mu * (dyv + dyu * 0.5) - P.kappa * (J - 1);
      vx[i] = (vx[i] + dt * (fx + (x < N - 1 ? P.load / N : 0))) * (1 - P.damping);
      vy[i] = (vy[i] + dt * fy) * (1 - P.damping);
      ux[i] += dt * vx[i]; uy[i] += dt * vy[i];
      if (!Number.isFinite(ux[i])) { ux[i] = 0; vx[i] = 0; }
      if (!Number.isFinite(uy[i])) { uy[i] = 0; vy[i] = 0; }
    }
    S.energy = energy / (N * N); S.Jmin = jmin;
    S.maxDisp = Math.max(...Array.from(ux, Math.abs));
    return { strainEnergy: S.energy, Jmin: S.Jmin, maxDisplacement: S.maxDisp, t: S.t };
  }

  return { P, ux, uy, S, step };
}

export default { NEPDE, createNonlinearElasticity };
