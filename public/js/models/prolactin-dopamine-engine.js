/* Human Atlas — prolactin–dopamine axis (educational only).
   Tuberoinfundibular dopamine tonic inhibition loop. Units: ng/mL. */
export const PRL = { dopamine: 1, prolactin: 10, dt: 0.1 };
export function createProlactinAxis(opts = {}) {
  const P = Object.assign({}, PRL, opts);
  const S = { prolactin: P.prolactin, dopamine: P.dopamine, t: 0 };
  function step(dt = P.dt) {
    S.prolactin += dt * (20 / (0.5 + S.dopamine) - 0.2 * S.prolactin);
    S.dopamine += dt * (0.2 * S.prolactin - S.dopamine);
    S.t += dt;
    return { prolactin: S.prolactin, dopamine: S.dopamine, t: S.t };
  }
  return { P, S, step };
}
export default { PRL, createProlactinAxis };
