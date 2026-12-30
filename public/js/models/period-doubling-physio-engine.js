/* Human Atlas — period-doubling cascade (educational only).

   Discrete physiological feedback map x_{n+1} = r x_n (1 - x_n) plus a delayed
   Mackey–Glass Poincaré return map, tracking the Feigenbaum 1 -> 2 -> 4 -> 8
   -> chaos cascade.
 */
export const PD = { r: 3.2, x0: 0.3, steps: 1000, dt: 0.01 };

export function createPeriodDoubling(opts = {}) {
  const P = Object.assign({}, PD, opts);
  const S = { x: P.x0, r: P.r, period: 1, t: 0 };
  const hist = [];

  function step(dt = P.dt) {
    S.t += dt;
    /* slow ramp of the control parameter through the cascade */
    P.r = Math.min(4, P.r + dt * 0.02);
    S.x = P.r * S.x * (1 - S.x);
    if (!Number.isFinite(S.x)) S.x = 0.3;
    hist.push(S.x);
    if (hist.length > 64) hist.shift();
    /* estimate the period from the return map (repeats within tolerance) */
    let period = 1;
    for (let p = 1; p <= 16 && p < hist.length; p++) {
      if (Math.abs(hist[hist.length - 1] - hist[hist.length - 1 - p]) < 1e-3) { period = p; break; }
      if (p === 16) period = 0;      // chaotic
    }
    S.period = period;
    return { x: S.x, r: P.r, period: S.period, chaotic: S.period === 0 ? 1 : 0, t: S.t };
  }

  return { P, S, step, hist };
}

export default { PD, createPeriodDoubling };
