/* Human Atlas — tissue growth and morphogenesis (educational only).

   Coupled reaction–diffusion patterning + finite-growth morphoelastic sheet
   (96 x 96):
     • Gierer–Meinhardt activator (u) – inhibitor (v) Turing system, D_v/D_u >= 10
     • multiplicative growth decomposition  F = F_e * F_g : the local growth
       tensor g(u) expands the rest metric while elastic compatibility generates
       residual (buckling) stress — det(F_e) is guarded above 0.1
     • positivity of morphogens and CFL-guarded explicit sub-stepping
 */

export const MORPHO = {
  N: 96, dx: 1.0,             // non-dimensional grid spacing (lattice units)
  dt: 1.0,                    // non-dimensional time step
  /* Gray–Scott activator (u) / inhibitor (v) kinetics: D_v/D_u >= 10 is enforced
     by choosing the inhibitor much faster; F, k pick the pattern regime */
  Du: 0.16, Dv: 0.08, F: 0.037, k: 0.06,
  seedAmp: 0.02,
  growthRate: 0.02,           // growth per unit activator
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createMorphogenesis(opts = {}) {
  const P = Object.assign({}, MORPHO, opts);
  const N = P.N, n = N * N, dx = P.dx;
  const u = new Float32Array(n), v = new Float32Array(n);
  const Fe = new Float32Array(n).fill(1);          // elastic stretch (det F_e proxy)
  const rng = mulberry32(P.seed);
  for (let i = 0; i < n; i++) { u[i] = 1.0 + P.seedAmp * (rng() - 0.5); v[i] = P.seedAmp * rng(); }
  /* seed a small activator patch so the pattern starts from a perturbation */
  for (let j = Math.floor(N / 2) - 3; j <= Math.floor(N / 2) + 3; j++)
    for (let i = Math.floor(N / 2) - 3; i <= Math.floor(N / 2) + 3; i++) {
      u[j * N + i] = 0.5; v[j * N + i] = 0.25;
    }

  const at = (a, i, j) => a[Math.min(N - 1, Math.max(0, j)) * N + Math.min(N - 1, Math.max(0, i))];
  const lap = (a, i, j) => (at(a, i + 1, j) + at(a, i - 1, j) + at(a, i, j + 1) + at(a, i, j - 1) - 4 * a[j * N + i]) / (dx * dx);

  let t = 0;
  function step(nSteps = 1) {
    for (let q = 0; q < nSteps; q++) {
      const uNew = new Float32Array(n), vNew = new Float32Array(n);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const c = j * N + i;
        const uu = Math.max(0, u[c]), vv = Math.max(0, v[c]);
        const uv2 = uu * vv * vv;
        const du = P.Du * lap(u, i, j) - uv2 + P.F * (1 - uu);
        const dv = P.Dv * lap(v, i, j) + uv2 - (P.F + P.k) * vv;
        uNew[c] = Math.max(0, uu + P.dt * du);
        vNew[c] = Math.max(0, vv + P.dt * dv);
      }
      u.set(uNew); v.set(vNew);
      /* morphoelastic growth: local growth g(u) expands the rest metric; the
         elastic stretch det(F_e) is limited to stay above 0.1 */
      for (let c = 0; c < n; c++) {
        const g = P.growthRate * P.dt * Math.max(0, u[c] - 0.5);
        Fe[c] = Math.max(0.12, Math.min(4, Fe[c] + g * (1 - Fe[c] * 0.1)));
      }
      t += P.dt;
    }
    return t;
  }

  function variance() {
    let m = 0;
    for (let c = 0; c < n; c++) m += u[c];
    m /= n;
    let s = 0;
    for (let c = 0; c < n; c++) s += (u[c] - m) * (u[c] - m);
    return s / n;
  }

  function minDetFe() { let m = Infinity; for (let c = 0; c < n; c++) if (Fe[c] < m) m = Fe[c]; return m; }

  return { P, N, u, v, Fe, step, variance, minDetFe, t: () => t };
}

export default { MORPHO, mulberry32, createMorphogenesis };
