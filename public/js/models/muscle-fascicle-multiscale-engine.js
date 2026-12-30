/* Human Atlas — muscle fascicle multiscale linkage (educational only).

   Three-level fibre -> fascicle (pennation angle alpha_f) -> aponeurosis
   shear-strain linkage computing the architectural gear ratio
       AGR = v_MTU / v_fiber.
   Units: rad, m/s.
 */
export const FASCICLE = { alpha0: 20 * Math.PI / 180, fiberLength0: 0.1, mtuLength0: 0.3, vMtu: 0.05 };

export function createFascicleMultiscale(opts = {}) {
  const P = Object.assign({}, FASCICLE, opts);
  const S = { t: 0, alpha: P.alpha0, fiberLength: P.fiberLength0, agr: 1 };
  function step(dt = 0.01) {
    S.t += dt;
    /* fascicle shortening rotates the pennation angle (constant-thickness model) */
    S.fiberLength = Math.max(0.5 * P.fiberLength0, S.fiberLength - P.vMtu * Math.cos(S.alpha) * dt);
    const thickness = P.fiberLength0 * Math.sin(P.alpha0);
    S.alpha = Math.asin(Math.max(-1, Math.min(1, thickness / S.fiberLength)));
    const vFiber = P.vMtu * Math.cos(S.alpha);
    S.agr = P.vMtu / Math.max(vFiber, 1e-9);
    return { pennation: S.alpha, fiberLength: S.fiberLength, gearRatio: S.agr, mtuVelocity: P.vMtu, fiberVelocity: vFiber, t: S.t };
  }
  return { P, S, step };
}

export default { FASCICLE, createFascicleMultiscale };
