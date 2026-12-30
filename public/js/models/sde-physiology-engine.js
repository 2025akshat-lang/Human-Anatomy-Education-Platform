/* Human Atlas — stochastic differential equation solver (educational only).

   Euler–Maruyama vs Milstein for
       dX = a(X) dt + b(X) dW + 0.5 b(X) b'(X) (dW^2 - dt)
   tracking the strong convergence error against the exact geometric Brownian
   motion / Ornstein–Uhlenbeck benchmarks.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export const SDE = { mu: 0.1, sigma: 0.3, x0: 1.0, T: 1.0, dt: 1e-3, seed: 12345 };

/* geometric Brownian motion: a = mu x, b = sigma x, b' = sigma */
export function createSDE(opts = {}) {
  const P = Object.assign({}, SDE, opts);
  const rng = mulberry32(P.seed);
  let xEM = P.x0, xMil = P.x0, t = 0;
  const a = (x) => P.mu * x;
  const b = (x) => P.sigma * x;
  const bp = () => P.sigma;
  let exact = P.x0;

  function step(dt = P.dt) {
    const dW = Math.sqrt(dt) * gauss(rng);
    xEM += a(xEM) * dt + b(xEM) * dW;
    xMil += a(xMil) * dt + b(xMil) * dW + 0.5 * b(xMil) * bp() * (dW * dW - dt);
    exact *= Math.exp((P.mu - 0.5 * P.sigma * P.sigma) * dt + P.sigma * dW);
    t += dt;
    if (!Number.isFinite(xEM)) xEM = P.x0;
    if (!Number.isFinite(xMil)) xMil = P.x0;
    return { em: xEM, milstein: xMil, exact, errEM: Math.abs(xEM - exact), errMil: Math.abs(xMil - exact), t };
  }

  return { P, step, get xEM() { return xEM; }, get xMil() { return xMil; } };
}

export default { SDE, mulberry32, gauss, createSDE };
