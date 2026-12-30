/* Human Atlas — moving-boundary tissue growth (educational only).

   1D Landau coordinate-transformed Stefan / moving-front tissue growth PDE
   (xi = x / L(t)) conserving mass across the expanding boundary L(t).
 */
export const MBG = { N: 50, L0: 0.2, growthRate: 0.01, D: 1e-3, dt: 0.01 };

export function createMovingBoundaryGrowth(opts = {}) {
  const P = Object.assign({}, MBG, opts);
  const N = P.N;
  const u = new Float64Array(N).fill(1);
  const S = { t: 0, L: P.L0, mass: 0, frontSpeed: P.growthRate };

  function step(dt = P.dt) {
    S.t += dt;
    /* expanding boundary L(t) */
    const dL = P.growthRate;
    S.L += dt * dL;
    const dxi = 1 / (N - 1);
    const un = Float64Array.from(u);
    for (let i = 1; i < N - 1; i++) {
      /* Landau transform: du/dt|xi = ... - (xi dL/L) du/dxi */
      const landau = -(i * dxi) * dL / S.L * (u[i + 1] - u[i - 1]) / (2 * dxi);
      const diff = P.D * (u[i + 1] - 2 * u[i] + u[i - 1]) / (dxi * dxi) * 0.01;
      un[i] = u[i] + dt * (landau + diff);
      if (!Number.isFinite(un[i])) un[i] = 1;
    }
    u.set(un);
    /* mass in the Landau coordinate is conserved: sum(u) * dxi * L */
    S.mass = u.reduce((s, v) => s + v, 0) * dxi * S.L;
    return { length: S.L, mass: S.mass, frontValue: u[N - 1], frontSpeed: dL, t: S.t };
  }

  return { P, u, S, step };
}

export default { MBG, createMovingBoundaryGrowth };
