/* Human Atlas — cerebellar internal model (educational only).
   Forward motor prediction + climbing-fibre error update. Units: deg, s. */
export const CEREBELLUM = { lr: 0.02, w: 0.5, dt: 0.005 };
export function createCerebellarModel(opts = {}) {
  const P = Object.assign({}, CEREBELLUM, opts);
  const S = { pred: 0, err: 0, t: 0 };
  function step(dt = P.dt, command = 1, actual = 1) {
    S.pred = P.w * command;
    S.err = actual - S.pred;
    P.w += P.lr * S.err * command;                        // climbing-fibre-driven plasticity
    S.t += dt;
    return { prediction: S.pred, error: S.err, weight: P.w, t: S.t };
  }
  return { P, S, step };
}
export default { CEREBELLUM, createCerebellarModel };
