/* Human Atlas — bile acid enterohepatic circulation (educational only).
   Gallbladder contraction + ileal ASBT recycling pool. Units: mmol, s. */
export const BILE = { pool: 3000, gallbladder: 0.2, recycling: 0.95, meal: 0, dt: 1 };
export function createBileAcid(opts = {}) {
  const P = Object.assign({}, BILE, opts);
  const S = { pool: P.pool, gallbladder: P.pool * P.gallbladder, t: 0 };
  function step(dt = P.dt) {
    const released = P.meal * S.gallbladder * 0.5;
    S.gallbladder = Math.max(0, S.gallbladder - released * dt * 0.01);
    /* ileal reabsorption returns most of the pool */
    const reabsorbed = released * P.recycling;
    S.pool += (reabsorbed - released) * dt * 0.01;
    S.gallbladder += (S.pool * P.gallbladder - S.gallbladder) * dt * 0.001;
    S.t += dt;
    return { pool: S.pool, gallbladder: S.gallbladder, released, t: S.t };
  }
  return { P, S, step, setMeal: (v) => { P.meal = v; } };
}
export default { BILE, createBileAcid };
