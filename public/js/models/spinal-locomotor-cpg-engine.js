/* Human Atlas — spinal locomotor CPG (educational only).
   Coupled half-center flexor–extensor oscillators. Units: Hz, s. */
export const CPG = { drive: 1, w: 3.0, tau: 0.15, adapt: 0.4, dt: 0.005 };
export function createLocomotorCPG(opts = {}) {
  const P = Object.assign({}, CPG, opts);
  const S = { flex: 0.5, ext: 0.5, aFlex: 0, aExt: 0, t: 0 };
  function step(dt = P.dt) {
    const fIn = P.drive - P.w * S.ext - S.aFlex;
    const eIn = P.drive - P.w * S.flex - S.aExt;
    S.flex = Math.max(0, Math.min(1, S.flex + dt * (Math.tanh(fIn) - S.flex) / P.tau));
    S.ext = Math.max(0, Math.min(1, S.ext + dt * (Math.tanh(eIn) - S.ext) / P.tau));
    S.aFlex += dt * (S.flex - S.aFlex) * P.adapt;
    S.aExt += dt * (S.ext - S.aExt) * P.adapt;
    S.t += dt;
    return { flexor: S.flex, extensor: S.ext, phase: Math.atan2(S.flex - 0.5, S.ext - 0.5), t: S.t };
  }
  return { P, S, step };
}
export default { CPG, createLocomotorCPG };
