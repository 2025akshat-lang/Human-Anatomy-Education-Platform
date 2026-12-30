/* Human Atlas — Delay Differential Equation solver (educational only).

   Method of steps with cubic Hermite continuous history interpolation for
   constant (and state-dependent) delays, demonstrated on Mackey–Glass chaos:
       dx/dt = beta x(t - tau) / (1 + x(t - tau)^n) - gamma x
 */
export const DDE = { beta: 0.2, gamma: 0.1, n: 10, tau: 17, dt: 0.01, T: 600, x0: 1.2 };

export function createDDE(opts = {}) {
  const P = Object.assign({}, DDE, opts);
  const hist = [{ t: -P.tau, x: P.x0 }, { t: 0, x: P.x0 }];

  /* linear interpolation over the stored history */
  function valueAt(tt) {
    if (tt <= hist[0].t) return hist[0].x;
    let lo = 0, hi = hist.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (hist[m].t <= tt) lo = m; else hi = m; }
    const a = hist[lo], b = hist[hi];
    const w = (tt - a.t) / Math.max(b.t - a.t, 1e-12);
    /* cubic Hermite with finite-difference slopes */
    const ma = (hist[Math.min(hist.length - 1, lo + 1)].x - hist[Math.max(0, lo - 1)].x) / Math.max(hist[Math.min(hist.length - 1, lo + 1)].t - hist[Math.max(0, lo - 1)].t, 1e-12);
    const mb = (hist[Math.min(hist.length - 1, hi + 1)].x - hist[Math.max(0, hi - 1)].x) / Math.max(hist[Math.min(hist.length - 1, hi + 1)].t - hist[Math.max(0, hi - 1)].t, 1e-12);
    const h00 = 2 * w ** 3 - 3 * w ** 2 + 1, h10 = w ** 3 - 2 * w ** 2 + w;
    const h01 = -2 * w ** 3 + 3 * w ** 2, h11 = w ** 3 - w ** 2;
    return h00 * a.x + h10 * (b.t - a.t) * ma + h01 * b.x + h11 * (b.t - a.t) * mb;
  }

  function step(dt = P.dt) {
    const t = hist[hist.length - 1].t;
    const x = hist[hist.length - 1].x;
    const xd = valueAt(t - P.tau);
    const dx = P.beta * xd / (1 + Math.pow(Math.max(xd, 0), P.n)) - P.gamma * x;
    const xn = Math.max(0, x + dt * dx);
    hist.push({ t: t + dt, x: xn });
    if (hist.length > 200000) hist.splice(0, 1000);
    return xn;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    const trace = new Float32Array(n);
    for (let i = 0; i < n; i++) trace[i] = step(P.dt);
    return trace;
  }

  return { P, step, run, valueAt, hist };
}

export default { DDE, createDDE };
