/* Human Atlas — retinal phototransduction cascade (educational only).
   Rhodopsin -> transducin -> PDE -> cGMP hydrolysis -> dark current. Units: s. */
export const PHOTO = { R0: 1, kAct: 5, kPDE: 20, kHyd: 0.8, kSyn: 1.2, kRec: 0.05, dt: 0.005, light: 0 };
export function createPhototransduction(opts = {}) {
  const P = Object.assign({}, PHOTO, opts);
  const S = { R: 1, T: 0, PDE: 0, cGMP: 1, current: 1, t: 0 };
  function step(dt = P.dt) {
    const light = P.light;
    S.R += dt * (1 - S.R) / 0.2 - dt * light * P.kAct * S.R;
    S.T += dt * (light * P.kAct * S.R - S.T / 0.05);
    S.PDE += dt * (P.kPDE * S.T - S.PDE / 0.05);
    S.cGMP += dt * (P.kSyn * (1 - S.cGMP) - P.kHyd * S.PDE * S.cGMP);
    S.cGMP = Math.max(0, Math.min(1.5, S.cGMP));
    S.current = S.cGMP;                        // CNG channel open probability ~ cGMP
    S.t += dt;
    return { rhodopsin: S.R, transducin: S.T, pde: S.PDE, cGMP: S.cGMP, darkCurrent: S.current, t: S.t };
  }
  return { P, S, step, setLight: (v) => { P.light = v; } };
}
export default { PHOTO, createPhototransduction };
