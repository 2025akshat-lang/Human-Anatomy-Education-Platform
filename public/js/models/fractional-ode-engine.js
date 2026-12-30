/* Human Atlas — Caputo fractional-order ODE solver (educational only).

   D_t^alpha y = f(t, y), 0 < alpha <= 1, via the Diethelm–Ford–Freed
   predictor–corrector with memory weights; reproduces the power-law
   Mittag–Leffler relaxation.
 */
export const FRACTIONAL = { alpha: 0.8, lambda: -1, dt: 0.05, T: 10, y0: 1 };

/* Gamma function (Lanczos approximation) */
export function gammaFn(z) {
  const g = 7;
  const C = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gammaFn(1 - z));
  z -= 1;
  let x = C[0];
  for (let i = 1; i < g + 2; i++) x += C[i] / (z + i);
  const t = z + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}

export function createFractionalODE(opts = {}) {
  const P = Object.assign({}, FRACTIONAL, opts);
  const f = opts.f || ((t, y) => P.lambda * y);

  function run() {
    const a = P.alpha, h = P.dt;
    const n = Math.round(P.T / h);
    const y = new Float64Array(n + 1);
    y[0] = P.y0;
    const b = (i) => Math.pow(i, a) - Math.pow(i - 1, a);
    const c = (i) => Math.pow(i + 1, a + 1) - 2 * Math.pow(i, a + 1) + Math.pow(i - 1, a + 1);
    for (let k = 1; k <= n; k++) {
      /* Adams-type corrector with the full memory sum */
      let sum = 0;
      for (let j = 0; j <= k - 1; j++) {
        sum += (j === 0 ? c(k - 1) : (c(k - 1 - j) - b(k - 1 - j))) * f(j * h, y[j]);
      }
      const pred = y[0] + Math.pow(h, a) / gammaFn(a + 1) * sum;
      const corr = y[0] + Math.pow(h, a) / gammaFn(a + 2) * (f(k * h, pred) + sum);
      y[k] = Math.max(0, corr);
    }
    return { y, t: Array.from({ length: n + 1 }, (_, i) => i * h) };
  }

  return { P, run, gammaFn };
}

export default { FRACTIONAL, gammaFn, createFractionalODE };
