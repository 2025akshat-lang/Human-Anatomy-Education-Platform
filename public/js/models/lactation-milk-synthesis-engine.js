/* Human Atlas — lactation (educational only).
   Prolactin synthesis rate vs autocrine feedback inhibitor of lactation. Units: mL/day. */
export const LACTATION = { prolactin: 100, fil: 0, milk: 600, demand: 1, dt: 0.1 };
export function createLactation(opts = {}) {
  const P = Object.assign({}, LACTATION, opts);
  const S = { prolactin: P.prolactin, fil: P.fil, milk: P.milk, t: 0 };
  function step(dt = P.dt) {
    S.fil += dt * (S.milk / 1000 - 0.5 * S.fil) / 2;
    const syn = 50 + 0.05 * S.prolactin * P.demand / (1 + S.fil);
    S.milk += dt * (syn - P.demand * S.milk / 600 * 0.5);
    S.milk = Math.max(0, S.milk);
    S.t += dt;
    return { prolactin: S.prolactin, feedbackInhibitor: S.fil, milkVolume: S.milk, t: S.t };
  }
  return { P, S, step };
}
export default { LACTATION, createLactation };
