/* Human Atlas — free-surface biofluid waves (educational only).

   1D depth-averaged shallow-water / height-function solver
       dh/dt + d(h u)/dx = 0,  du/dt + u du/dx = -g dh/dx
   with a positivity-preserving wet/dry depth floor.  Units: m, m/s.
 */
export const FSB = { N: 100, L: 1.0, h0: 0.1, g: 9.81, dt: 0.0005, floor: 1e-4 };

export function createFreeSurfaceBiofluid(opts = {}) {
  const P = Object.assign({}, FSB, opts);
  const N = P.N, dx = P.L / (N - 1);
  const h = new Float64Array(N).fill(P.h0), u = new Float64Array(N);
  for (let i = 0; i < N; i++) h[i] = P.h0 + 0.02 * Math.exp(-Math.pow((i * dx - 0.5) / 0.1, 2));
  const S = { t: 0, volume: 0, maxHeight: 0, minHeight: P.h0 };

  function step(dt = P.dt) {
    S.t += dt;
    const hn = Float64Array.from(h), un = Float64Array.from(u);
    for (let i = 1; i < N - 1; i++) {
      const fluxR = h[i] * u[i], fluxL = h[i - 1] * u[i - 1];
      hn[i] = h[i] - dt * (fluxR - fluxL) / dx;
      un[i] = u[i] - dt * (u[i] * (u[i + 1] - u[i - 1]) / (2 * dx) + P.g * (h[i + 1] - h[i - 1]) / (2 * dx));
      /* positivity-preserving wet/dry floor */
      hn[i] = Math.max(P.floor, hn[i]);
      if (!Number.isFinite(hn[i])) hn[i] = P.floor;
      if (!Number.isFinite(un[i])) un[i] = 0;
    }
    h.set(hn); u.set(un);
    let vol = 0, mx = 0, mn = Infinity;
    for (let i = 0; i < N; i++) { vol += h[i] * dx; mx = Math.max(mx, h[i]); mn = Math.min(mn, h[i]); }
    S.volume = vol; S.maxHeight = mx; S.minHeight = mn;
    return { volume: vol, maxHeight: mx, minHeight: mn, surfaceVelocity: u[Math.floor(N / 2)], t: S.t };
  }

  return { P, h, u, S, step };
}

export default { FSB, createFreeSurfaceBiofluid };
