/* Human Atlas — synaptic vesicle pools (educational only).
   Readily releasable, recycling and reserve pool trafficking. Units: vesicles. */
export const VESICLE = { rrp: 10, recycling: 100, reserve: 300, release: 0, dt: 0.001 };
export function createVesiclePools(opts = {}) {
  const P = Object.assign({}, VESICLE, opts);
  const S = { rrp: P.rrp, recycling: P.recycling, reserve: P.reserve, t: 0 };
  function step(dt = P.dt) {
    const rel = Math.min(S.rrp, P.release * dt * 10);
    S.rrp -= rel;
    S.recycling += rel * 0.9;
    S.rrp += dt * (S.recycling * 0.05 - S.rrp * 0.01);
    S.recycling += dt * (S.reserve * 0.002 - S.recycling * 0.05);
    S.reserve += dt * (-S.reserve * 0.002 + S.recycling * 0.001);
    S.t += dt;
    return { rrp: S.rrp, recycling: S.recycling, reserve: S.reserve, released: rel / Math.max(dt, 1e-9), t: S.t };
  }
  return { P, S, step, setRelease: (v) => { P.release = v; } };
}
export default { VESICLE, createVesiclePools };
