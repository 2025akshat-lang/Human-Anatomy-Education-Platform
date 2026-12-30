/* Human Atlas — Runge–Kutta 4 solver with convergence order (educational only).

   Classical RK4 and the 3/8-rule RK4, plus a step-halving empirical
   convergence-order estimator p = log2(|e_h| / |e_{h/2}|).
 */
export function rk4(f, y, t, dt) {
  const k1 = f(t, y);
  const k2 = f(t + dt / 2, y + dt / 2 * k1);
  const k3 = f(t + dt / 2, y + dt / 2 * k2);
  const k4 = f(t + dt, y + dt * k3);
  return y + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
}

export function rk4_38(f, y, t, dt) {
  const k1 = f(t, y);
  const k2 = f(t + dt / 3, y + dt / 3 * k1);
  const k3 = f(t + 2 * dt / 3, y + dt * (-1 / 3 * k1 + k2));
  const k4 = f(t + dt, y + dt * (k1 - k2 + k3));
  return y + dt / 8 * (k1 + 3 * k2 + 3 * k3 + k4);
}

export function createRK4(opts = {}) {
  const f = opts.f ?? ((t, y) => -y);
  const exact = opts.exact ?? ((t) => Math.exp(-t));
  const T = opts.T ?? 1;

  function solve(dt, scheme = 'rk4') {
    let y = 1, t = 0;
    const n = Math.round(T / dt);
    for (let i = 0; i < n; i++) { y = (scheme === 'rk4' ? rk4 : rk4_38)(f, y, t, dt); t += dt; }
    return y;
  }

  function convergenceOrder(scheme = 'rk4') {
    const dt = T / 20;
    const e1 = Math.abs(solve(dt, scheme) - exact(T));
    const e2 = Math.abs(solve(dt / 2, scheme) - exact(T));
    return { e_h: e1, e_h2: e2, p: Math.log2(e1 / Math.max(e2, 1e-30)) };
  }

  return { f, exact, T, solve, convergenceOrder, rk4, rk4_38 };
}

export default { rk4, rk4_38, createRK4 };
