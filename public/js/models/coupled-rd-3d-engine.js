/* Human Atlas — 3D coupled reaction–diffusion (educational only).

   3-species reaction–diffusion PDE on a 24 x 24 x 24 grid with a 7-point
   Laplacian and CFL-guarded sub-stepping, tracking the total species mass and
   peak concentration.
 */
export const CRD3 = { N: 24, D: 0.1, dt: 0.02, k: 0.05, a: 0.5, substeps: 2 };

export function createCoupledRD3D(opts = {}) {
  const P = Object.assign({}, CRD3, opts);
  const N = P.N, n = N * N * N;
  const A = new Float64Array(n).fill(0.2), B = new Float64Array(n).fill(0.1), C = new Float64Array(n).fill(0.05);
  /* a central seed blob */
  const mid = Math.floor(N / 2);
  for (let k = mid - 2; k <= mid + 2; k++) for (let j = mid - 2; j <= mid + 2; j++) for (let i = mid - 2; i <= mid + 2; i++) A[(k * N + j) * N + i] = 1.0;
  const S = { t: 0, massA: 0, peakA: 0 };
  const idx = (i, j, k) => (k * N + j) * N + i;
  /* CFL guard: dt <= dx^2 / (6 D) */
  const dtMax = 1 / (6 * P.D + 1e-9);
  const dt = Math.min(P.dt, 0.4 * dtMax);

  function step() {
    S.t += dt;
    for (let s = 0; s < P.substeps; s++) {
      const nA = Float64Array.from(A), nB = Float64Array.from(B), nC = Float64Array.from(C);
      for (let k = 1; k < N - 1; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
        const c = idx(i, j, k);
        const lapA = A[c + 1] + A[c - 1] + A[c + N] + A[c - N] + A[c + N * N] + A[c - N * N] - 6 * A[c];
        const lapB = B[c + 1] + B[c - 1] + B[c + N] + B[c - N] + B[c + N * N] + B[c - N * N] - 6 * B[c];
        const lapC = C[c + 1] + C[c - 1] + C[c + N] + C[c - N] + C[c + N * N] + C[c - N * N] - 6 * C[c];
        const r1 = P.k * A[c] * (1 - A[c]) - P.k * 0.5 * A[c] * B[c];
        const r2 = P.k * 0.5 * A[c] * B[c] - P.k * B[c];
        const r3 = P.k * B[c] - P.k * 0.3 * C[c];
        nA[c] = Math.max(0, A[c] + dt * (P.D * lapA + r1));
        nB[c] = Math.max(0, B[c] + dt * (P.D * lapB + r2));
        nC[c] = Math.max(0, C[c] + dt * (P.D * lapC + r3));
        if (!Number.isFinite(nA[c])) nA[c] = 0;
        if (!Number.isFinite(nB[c])) nB[c] = 0;
        if (!Number.isFinite(nC[c])) nC[c] = 0;
      }
      A.set(nA); B.set(nB); C.set(nC);
    }
    let mass = 0, peak = 0;
    for (let i = 0; i < n; i++) { mass += A[i]; if (A[i] > peak) peak = A[i]; }
    S.massA = mass; S.peakA = peak;
    return { totalMassA: mass, peakA: peak, totalMassB: B.reduce((s, x) => s + x, 0), t: S.t };
  }

  return { P, A, B, C, S, step, dt };
}

export default { CRD3, createCoupledRD3D };
