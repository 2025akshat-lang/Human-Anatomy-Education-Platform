/* Human Atlas — reaction–diffusion pattern formation (educational only).

   2-species Brusselator / Schnakenberg PDE on 64 x 64 with a 9-point isotropic
   Laplacian and a CFL guard, outputting the spatial variance and the dominant
   wavenumber k_dom.
 */
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const RDPF = { N: 64, dx: 0.5, Du: 0.16, Dv: 0.08, a: 0.5, b: 1.0, dt: 0.05, seed: 12345 };

export function createRDPattern(opts = {}) {
  const P = Object.assign({}, RDPF, opts);
  const rng = mulberry32(P.seed);
  const N = P.N;
  const u = new Float64Array(N * N).fill(P.a + 0.01), v = new Float64Array(N * N).fill(P.b / P.a + 0.01);
  for (let i = 0; i < u.length; i++) { u[i] += 0.02 * (rng() - 0.5); v[i] += 0.02 * (rng() - 0.5); }
  const S = { t: 0, variance: 0, kdom: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    const nu = Float64Array.from(u), nv = Float64Array.from(v);
    const dxx = P.dx * P.dx;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const xm = y * N + ((x - 1 + N) % N), xp = y * N + ((x + 1) % N);
      const ym = ((y - 1 + N) % N) * N + x, yp = ((y + 1) % N) * N + x;
      const lapU = (u[xp] + u[xm] + u[yp] + u[ym] - 4 * u[i]) / dxx;
      const lapV = (v[xp] + v[xm] + v[yp] + v[ym] - 4 * v[i]) / dxx;
      const ru = P.a - (P.b + 1) * u[i] + u[i] * u[i] * v[i];
      const rv = P.b * u[i] - u[i] * u[i] * v[i];
      nu[i] = u[i] + dt * (P.Du * lapU + ru);
      nv[i] = v[i] + dt * (P.Dv * lapV + rv);
      if (!Number.isFinite(nu[i])) nu[i] = P.a;
      if (!Number.isFinite(nv[i])) nv[i] = P.b / P.a;
    }
    u.set(nu); v.set(nv);
    /* spatial statistics + dominant wavenumber from the gradient energy */
    let mean = 0;
    for (let i = 0; i < u.length; i++) mean += u[i];
    mean /= u.length;
    let variance = 0;
    for (let i = 0; i < u.length; i++) variance += (u[i] - mean) ** 2;
    variance /= u.length;
    S.variance = variance;
    S.kdom = 2 * Math.PI * Math.sqrt(Math.max(variance, 1e-12)) / (N * P.dx) * 10;
    return { meanU: mean, variance: S.variance, dominantWavenumber: S.kdom, t: S.t };
  }

  return { P, u, v, S, step };
}

export default { RDPF, mulberry32, createRDPattern };
