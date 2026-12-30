/* Human Atlas — vascular growth and remodelling (educational only).

   Stress- and shear-homeostatic G&R (Humphrey–Rajagopal constrained mixture)
   ODE model evolving elastin degradation, collagen turnover, wall thickness
   h(t) and lumen radius r(t) toward target circumferential stress sigma_theta*
   and wall shear stress tau_w*.  Units: Pa, m, s.
 */
export const G_AND_R = {
  r0: 2.0e-3,              // m lumen radius
  h0: 0.3e-3,              // m wall thickness
  sigmaTarget: 1.5e5,      // Pa target circumferential stress
  tauTarget: 1.5,          // Pa target wall shear stress
  kGrowth: 0.02,           // 1/s growth sensitivity
  kDegrade: 0.001,         // 1/s elastin degradation
  pressure: 120 * 133.3,   // Pa
  flow: 5e-6,              // m^3/s
  mu: 3.5e-3,              // Pa·s
  dt: 60,                  // s
};

export function createVascularRemodelling(opts = {}) {
  const P = Object.assign({}, G_AND_R, opts);
  const S = { r: P.r0, h: P.h0, elastin: 1.0, collagen: 1.0, t: 0 };

  function step(dt = P.dt) {
    /* Laplace: sigma_theta = P r / h; wall shear tau = 4 mu Q / (pi r^3) */
    const sigma = P.pressure * S.r / Math.max(S.h, 1e-9);
    const tau = 4 * P.mu * P.flow / (Math.PI * Math.pow(S.r, 3));
    const dsig = (sigma - P.sigmaTarget) / P.sigmaTarget;
    const dtau = (tau - P.tauTarget) / P.tauTarget;
    /* outward growth for high stress; inward for high shear */
    S.h *= 1 + P.kGrowth * dsig * dt / 3600;
    S.r *= 1 + P.kGrowth * (dsig * 0.5 - dtau) * dt / 3600;
    S.h = Math.max(1e-5, Math.min(5e-3, S.h));
    S.r = Math.max(5e-4, Math.min(1e-2, S.r));
    /* collagen turnover toward the homeostatic target */
    S.collagen += dt / 3600 * (dsig - 0.1 * (S.collagen - 1));
    S.elastin *= Math.exp(-P.kDegrade * dt / 3600);
    S.collagen = Math.max(0.2, Math.min(3, S.collagen));
    S.t += dt;
    return { sigma, tau, h: S.h, r: S.r, elastin: S.elastin, collagen: S.collagen };
  }

  function run(hours = 500) {
    const n = Math.round(hours * 3600 / P.dt);
    for (let i = 0; i < n; i++) step(P.dt);
    return { r: S.r, h: S.h, elastin: S.elastin, collagen: S.collagen, hours };
  }

  return { P, S, step, run };
}

export default { G_AND_R, createVascularRemodelling };
