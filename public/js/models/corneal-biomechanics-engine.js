/* Human Atlas — corneal biomechanics (educational only).
   Anisotropic stromal lamellae inflation hysteresis. Units: Pa, m, s. */
export const CORNEA = { E_para: 3.0e5, E_perp: 1.0e5, R: 7.8e-3, h: 0.55e-3, P: 2000, visco: 0.15, dt: 0.05 };
export function createCornea(opts = {}) {
  const P = Object.assign({}, CORNEA, opts);
  const S = { strain: 0, strainRate: 0, t: 0 };
  function step(dt = P.dt) {
    /* Laplace: sigma = P R / (2 h); anisotropic split into lamellar directions */
    const sigma = P.P * P.R / (2 * P.h);
    const target = sigma / P.E_para;
    S.strainRate = (target - S.strain) / Math.max(P.visco, 1e-6);
    S.strain += dt * S.strainRate;
    S.t += dt;
    return { stress: sigma, strain: S.strain, strainPerp: sigma / P.E_perp, hysteresis: sigma * (1 - P.visco), t: S.t };
  }
  return { P, S, step };
}
export default { CORNEA, createCornea };
