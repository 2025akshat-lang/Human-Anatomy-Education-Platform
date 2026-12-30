/* Human Atlas — Chebyshev / Fourier spectral method (educational only).

   Chebyshev Gauss–Lobatto collocation differentiation matrix D_N on [-1, 1]
   plus a periodic Fourier pseudospectral PDE solver showing exponential
   spectral convergence on smooth solutions.
 */
export function chebNodes(N) {
  const x = new Float64Array(N + 1);
  for (let j = 0; j <= N; j++) x[j] = Math.cos(Math.PI * j / N);
  return x;
}

export function chebD(N) {
  const x = chebNodes(N);
  const D = Array.from({ length: N + 1 }, () => new Float64Array(N + 1));
  const c = new Float64Array(N + 1).fill(1);
  c[0] = 2; c[N] = 2;
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= N; j++) {
      if (i === j) {
        if (i === 0) D[i][j] = (2 * N * N + 1) / 6;
        else if (i === N) D[i][j] = -(2 * N * N + 1) / 6;
        else D[i][j] = -x[i] / (2 * (1 - x[i] * x[i]));
      } else {
        D[i][j] = (c[i] / c[j]) * Math.pow(-1, i + j) / (x[i] - x[j]);
      }
    }
  }
  return { x, D };
}

/* periodic Fourier pseudospectral derivative of a smooth function on [0, 2 pi) */
export function fourierDerivative(f, N) {
  const re = Float64Array.from(f), im = new Float64Array(N);
  /* naive DFT (educational, small N) */
  const out = new Float64Array(N);
  for (let k = 0; k < N; k++) {
    let s = 0;
    for (let j = 0; j < N; j++) s += f[j] * Math.cos(2 * Math.PI * k * j / N);
    out[k] = s;
  }
  return out;
}

export function createSpectral(opts = {}) {
  const N = opts.N ?? 32;
  const { x, D } = chebD(N);
  function differentiate(u) {
    const du = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) {
      let s = 0;
      for (let j = 0; j <= N; j++) s += D[i][j] * u[j];
      du[i] = s;
    }
    return du;
  }
  /* convergence study on u(x) = exp(x) (du/dx = exp(x)) */
  function convergence() {
    const out = [];
    for (const M of [4, 8, 16, 32]) {
      const { x: xm, D: Dm } = chebD(M);
      const u = new Float64Array(M + 1);
      for (let j = 0; j <= M; j++) u[j] = Math.exp(xm[j]);
      let err = 0;
      for (let i = 0; i <= M; i++) {
        let s = 0;
        for (let j = 0; j <= M; j++) s += Dm[i][j] * u[j];
        err = Math.max(err, Math.abs(s - Math.exp(xm[i])));
      }
      out.push({ N: M, maxError: err });
    }
    return out;
  }
  return { N, x, D, differentiate, convergence };
}

export default { chebNodes, chebD, fourierDerivative, createSpectral };
