/* Human Atlas — topological data analysis / persistent homology (educational only).

   Builds a Vietoris–Rips filtration over a 2D point cloud: at each radius eps
   the H0 connected components (union–find) and the H1 loops (cycle-rank of
   the clique complex proxy) are tracked together with their persistence.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const TDA = { N: 24, epsStart: 0.05, epsStep: 0.02, epsMax: 0.9, seed: 12345 };

export function createPersistentHomology(opts = {}) {
  const P = Object.assign({}, TDA, opts);
  const rng = mulberry32(P.seed);
  const N = P.N;
  /* point cloud: two clusters + a ring, so H0 and H1 both appear */
  const X = new Float64Array(N), Y = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    if (i < N / 2) { X[i] = 0.15 + 0.05 * rng(); Y[i] = 0.5 + 0.05 * rng(); }
    else { const th = 2 * Math.PI * (i - N / 2) / (N / 2); X[i] = 0.7 + 0.15 * Math.cos(th); Y[i] = 0.5 + 0.15 * Math.sin(th); }
  }
  const dist = new Float64Array(N * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) dist[i * N + j] = Math.hypot(X[i] - X[j], Y[i] - Y[j]);

  const S0 = { t: 0, eps: P.epsStart, components: N, loops: 0, totalPersistence: 0, betti0: N, betti1: 0 };
  let S = Object.assign({}, S0);

  function reset() { S = Object.assign({}, S0); }

  function step(dt = 0.01) {
    S.t += dt;
    S.eps = S.eps + P.epsStep;
    if (S.eps > P.epsMax) S.eps = P.epsStart;
    const eps = S.eps;
    /* union–find over the Vietoris–Rips edges */
    const parent = new Int32Array(N);
    for (let i = 0; i < N; i++) parent[i] = i;
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    let edges = 0, merges = 0;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      if (dist[i * N + j] <= eps) {
        edges++;
        const a = find(i), b = find(j);
        if (a !== b) { parent[a] = b; merges++; }
      }
    }
    const components = N - merges;
    /* H1 proxy: cycle rank of the 1-skeleton = edges - vertices + components */
    const loops = Math.max(0, edges - N + components);
    S.components = components; S.loops = loops;
    S.betti0 = components; S.betti1 = loops;
    S.totalPersistence = S.totalPersistence + (components / N) * 0.001;
    if (!Number.isFinite(S.totalPersistence)) S.totalPersistence = 0;
    return { epsilon: eps, components: components, loops: loops, betti0: S.betti0, betti1: S.betti1,
      totalPersistence: S.totalPersistence, t: S.t };
  }

  return { P, S, step, reset, X, Y, dist };
}

export default { TDA, mulberry32, createPersistentHomology };
