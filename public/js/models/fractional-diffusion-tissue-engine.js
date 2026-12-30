/* Human Atlas — space-fractional diffusion (educational only).

   1D Riesz space-fractional diffusion  du/dt = -(-laplacian)^(alpha/2) u,
   1 < alpha <= 2, applied through a cosine-basis spectral multiplier showing
   heavy-tailed anomalous spreading.
 */
export const FDT = { N: 128, L: 1.0, alpha: 1.5, D: 1e-3, dt: 0.01 };

export function createFractionalDiffusion(opts = {}) {
  const P = Object.assign({}, FDT, opts);
  const N = P.N;
  const u = new Float64Array(N);
  const k = new Float64Array(N);
  for (let i = 0; i < N; i++) { const x = i * P.L / N; u[i] = Math.exp(-Math.pow((x - 0.5) / 0.03, 2)); k[i] = Math.PI * i / P.L; }
  const S = { t: 0, variance: 0, peak: 1 };

  /* discrete cosine transform (educational, small N) */
  function dct(a) {
    const out = new Float64Array(N);
    for (let m = 0; m < N; m++) {
      let s = 0;
      for (let n = 0; n < N; n++) s += a[n] * Math.cos(Math.PI * m * (n + 0.5) / N);
      out[m] = s * (m === 0 ? Math.sqrt(1 / N) : Math.sqrt(2 / N));
    }
    return out;
  }
  function idct(a) {
    const out = new Float64Array(N);
    for (let n = 0; n < N; n++) {
      let s = 0;
      for (let m = 0; m < N; m++) s += a[m] * Math.cos(Math.PI * m * (n + 0.5) / N) * (m === 0 ? Math.sqrt(1 / N) : Math.sqrt(2 / N));
      out[n] = s;
    }
    return out;
  }

  function step(dt = P.dt) {
    S.t += dt;
    const c = dct(u);
    /* fractional Laplacian multiplier |k|^alpha */
    for (let m = 0; m < N; m++) c[m] *= Math.exp(-P.D * Math.pow(k[m], P.alpha) * dt);
    const un = idct(c);
    for (let i = 0; i < N; i++) u[i] = Number.isFinite(un[i]) ? Math.max(0, un[i]) : 0;
    let m = 0, peak = 0;
    for (let i = 0; i < N; i++) { m += u[i] * i / N; if (u[i] > peak) peak = u[i]; }
    const mean = m / Math.max(u.reduce((s, v) => s + v, 0), 1e-12);
    let v = 0;
    for (let i = 0; i < N; i++) v += u[i] * Math.pow(i / N - mean, 2);
    S.variance = v / Math.max(u.reduce((s, x) => s + x, 0), 1e-12);
    S.peak = peak;
    return { variance: S.variance, peak: S.peak, alpha: P.alpha, t: S.t };
  }

  return { P, u, S, step };
}

export default { FDT, createFractionalDiffusion };
