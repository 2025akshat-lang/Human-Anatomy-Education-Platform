/* Human Atlas — nonlinear advection–diffusion–reaction (educational only).

   1D nonlinear ADR PDE with upwind advection, Crank–Nicolson diffusion and a
   saturable Michaelis–Menten reaction sink.
 */
export const ADR = { N: 100, L: 1.0, c: 0.5, D: 1e-3, Vmax: 0.2, Km: 0.1, dt: 0.01 };

export function createNonlinearADR(opts = {}) {
  const P = Object.assign({}, ADR, opts);
  const N = P.N;
  const dx = P.L / (N - 1);
  const u = new Float64Array(N);
  for (let i = 0; i < N; i++) u[i] = Math.exp(-Math.pow((i * dx - 0.3) / 0.05, 2));
  const S = { t: 0, mass: 0, peak: 1 };

  function step(dt = P.dt) {
    S.t += dt;
    const un = Float64Array.from(u);
    /* implicit (Crank–Nicolson) tridiagonal diffusion + explicit upwind advection */
    const a = P.D * dt / (2 * dx * dx);
    const rhs = new Float64Array(N);
    for (let i = 1; i < N - 1; i++) {
      const adv = P.c > 0 ? P.c * (u[i] - u[i - 1]) / dx : P.c * (u[i + 1] - u[i]) / dx;
      const sink = P.Vmax * u[i] / (P.Km + u[i]);
      rhs[i] = u[i] - dt * adv - dt * sink + a * (u[i + 1] - 2 * u[i] + u[i - 1]);
    }
    /* Thomas solve of (1 + 2a) u^{n+1} - a u^{n+1}_{i±1} = rhs */
    const lower = -a, diag = 1 + 2 * a, upper = -a;
    const cp = new Float64Array(N), dp = Float64Array.from(rhs);
    cp[0] = upper / diag;
    for (let i = 1; i < N; i++) { const m = diag - lower * cp[i - 1]; cp[i] = upper / m; dp[i] = (dp[i] - lower * dp[i - 1]) / m; }
    un[N - 1] = dp[N - 1];
    for (let i = N - 2; i >= 0; i--) un[i] = dp[i] - cp[i] * un[i + 1];
    for (let i = 0; i < N; i++) u[i] = Number.isFinite(un[i]) ? Math.max(0, un[i]) : 0;
    let mass = 0, peak = 0;
    for (let i = 0; i < N; i++) { mass += u[i] * dx; if (u[i] > peak) peak = u[i]; }
    S.mass = mass; S.peak = peak;
    return { mass: S.mass, peak: S.peak, centre: u[Math.floor(N / 2)], t: S.t };
  }

  return { P, u, S, step };
}

export default { ADR, createNonlinearADR };
