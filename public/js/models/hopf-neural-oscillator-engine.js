/* Human Atlas — Hopf neural oscillator normal form (educational only).

   Stuart–Landau / supercritical and subcritical Hopf normal form
       dz/dt = (mu + i omega) z - (1 + i b) |z|^2 z
   with the bifurcation parameter mu crossing 0.
 */
export const HOPF = { mu: -0.05, omega: 1.0, b: 0.3, dt: 0.005, x: 0.05, y: 0.0 };

export function createHopfOscillator(opts = {}) {
  const P = Object.assign({}, HOPF, opts);
  const S = { x: P.x, y: P.y, r: Math.hypot(P.x, P.y), theta: 0, t: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    /* slow sweep of mu across the bifurcation */
    P.mu += dt * 0.02;
    const r2 = S.x * S.x + S.y * S.y;
    const dx = (P.mu - r2) * S.x - (P.omega + P.b * r2) * S.y;
    const dy = (P.omega + P.b * r2) * S.x + (P.mu - r2) * S.y;
    S.x += dt * dx; S.y += dt * dy;
    if (!Number.isFinite(S.x) || !Number.isFinite(S.y)) { S.x = 0.05; S.y = 0; }
    S.r = Math.hypot(S.x, S.y);
    S.theta = Math.atan2(S.y, S.x);
    return { x: S.x, y: S.y, amplitude: S.r, phase: S.theta, mu: P.mu, t: S.t };
  }

  return { P, S, step };
}

export default { HOPF, createHopfOscillator };
