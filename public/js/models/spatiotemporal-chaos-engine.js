/* Human Atlas — spatiotemporal chaos in an excitable medium (educational only).

   2D excitable medium (64 x 64) in the spiral-breakup regime computing the
   topological phase-singularity (defect) count and the spatial correlation
   length.
 */
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const STC = { N: 64, D: 0.2, dt: 0.02, a: 0.75, b: 0.02, c: 0.5, seed: 12345 };

export function createSpatioTemporalChaos(opts = {}) {
  const P = Object.assign({}, STC, opts);
  const rng = mulberry32(P.seed);
  const N = P.N;
  const u = new Float64Array(N * N), v = new Float64Array(N * N);
  /* spiral seed: break the medium into the spiral-breakup regime */
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    u[i] = (x < N / 2 && y > N / 3) ? 0.5 + 0.1 * rng() : 0.0;
    v[i] = 0.3;
  }
  const S = { t: 0, defects: 0, corrLength: 0, activeFraction: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    const nu = Float64Array.from(u), nv = Float64Array.from(v);
    const dxx = 1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const xm = y * N + ((x - 1 + N) % N), xp = y * N + ((x + 1) % N);
      const ym = ((y - 1 + N) % N) * N + x, yp = ((y + 1) % N) * N + x;
      const lap = u[xp] + u[xm] + u[yp] + u[ym] - 4 * u[i];
      nu[i] = u[i] + dt * (P.D * lap + u[i] * (1 - u[i]) * (u[i] - P.a) - v[i]);
      nv[i] = v[i] + dt * P.b * (u[i] - P.c * v[i]);
      if (!Number.isFinite(nu[i])) nu[i] = 0;
      if (!Number.isFinite(nv[i])) nv[i] = 0;
    }
    u.set(nu); v.set(nv);
    /* defect count: phase singularities from the gradient curl on the 4-neighbour loop */
    let defects = 0;
    for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) {
      const i = y * N + x;
      const a1 = Math.atan2(v[i] - 0.2, u[i] - P.a), a2 = Math.atan2(v[i + 1] - 0.2, u[i + 1] - P.a);
      const a3 = Math.atan2(v[i + N + 1] - 0.2, u[i + N + 1] - P.a), a4 = Math.atan2(v[i + N] - 0.2, u[i + N] - P.a);
      let sum = 0;
      const wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d));
      sum = wrap(a2 - a1) + wrap(a3 - a2) + wrap(a4 - a3) + wrap(a1 - a4);
      if (Math.abs(sum) > 3) defects++;
    }
    S.defects = defects;
    /* spatial correlation length from the two-point correlation decay */
    let mean = 0;
    for (let i = 0; i < u.length; i++) mean += u[i];
    mean /= u.length;
    let var0 = 0;
    for (let i = 0; i < u.length; i++) var0 += (u[i] - mean) ** 2;
    var0 /= u.length;
    let corr = 0;
    for (let lag = 1; lag <= 10; lag++) {
      let c = 0, n = 0;
      for (let i = 0; i + lag < u.length; i++) { c += (u[i] - mean) * (u[i + lag] - mean); n++; }
      c /= Math.max(n, 1) * Math.max(var0, 1e-12);
      if (c > 0.5) corr = lag; else break;
    }
    S.corrLength = corr;
    let act = 0;
    for (let i = 0; i < u.length; i++) if (u[i] > 0.5) act++;
    S.activeFraction = act / u.length;
    return { defectCount: S.defects, correlationLength: S.corrLength, activeFraction: S.activeFraction, t: S.t };
  }

  return { P, u, v, S, step };
}

export default { STC, mulberry32, createSpatioTemporalChaos };
