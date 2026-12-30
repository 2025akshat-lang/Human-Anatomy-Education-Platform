/* Human Atlas — mitochondrial oxidative phosphorylation (educational only).
   Proton-motive force, ATP synthase flux and ROS leak scaling. Units: mV, a.u. */
export const OXPHOS = { pmf: 180, atp: 1, ros: 0.01, adp: 1, dt: 0.01 };
export function createOxphos(opts = {}) {
  const P = Object.assign({}, OXPHOS, opts);
  const S = { pmf: P.pmf, atp: P.atp, ros: P.ros, t: 0 };
  function step(dt = P.dt) {
    const flux = 0.5 * S.pmf * P.adp / (P.adp + 0.2);
    S.atp += dt * (flux * 0.01 - 0.05 * S.atp);
    S.pmf += dt * (200 - flux * 0.5 - S.pmf) / 0.5;
    S.ros += dt * (0.001 * Math.pow(S.pmf / 180, 4) - 0.02 * S.ros);
    S.t += dt;
    return { pmf: S.pmf, atpFlux: flux, atp: S.atp, rosLeak: S.ros, t: S.t };
  }
  return { P, S, step };
}
export default { OXPHOS, createOxphos };
