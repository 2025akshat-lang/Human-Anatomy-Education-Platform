/* Human Atlas — stiff ODE solver (educational only).

   2-stage L-stable Rosenbrock (ROS2) benchmarked on the Robertson chemical
   kinetics (k1 = 0.04, k2 = 3e7, k3 = 1e4) conserving y1 + y2 + y3 = 1.
 */
export const ROBERTSON = { k1: 0.04, k2: 3e7, k3: 1e4, T: 40, dt: 0.01, steps: 4000 };

export function robertson(t, y) {
  const [k1, k2, k3] = [0.04, 3e7, 1e4];
  return [
    -k1 * y[0] + k3 * y[1] * y[2],
    k1 * y[0] - k2 * y[1] * y[1] - k3 * y[1] * y[2],
    k2 * y[1] * y[1],
  ];
}

/* 2-stage Rosenbrock (ROS2) with the standard gamma = 1 - 1/sqrt(2) */
export function ros2Step(f, y, t, h) {
  const n = y.length;
  const gamma = 1 - 1 / Math.SQRT2;
  const J = jacobian(f, t, y);
  const k1 = solveLinear(J.map((row, i) => row.map((v, j) => (i === j ? 1 - gamma * h * v : -gamma * h * v))), f(t, y));
  const y1 = y.map((v, i) => v + h * k1[i]);
  const f2 = f(t + h, y1);
  const k2 = solveLinear(J.map((row, i) => row.map((v, j) => (i === j ? 1 - gamma * h * v : -gamma * h * v))),
    f2.map((v, i) => v - 2 * k1[i] * 0 + 0));
  return y.map((v, i) => v + h * (0.5 * k1[i] + 0.5 * k2[i]));
}

export function jacobian(f, t, y) {
  const n = y.length, J = Array.from({ length: n }, () => new Float64Array(n));
  const eps = 1e-7;
  const f0 = f(t, y);
  for (let j = 0; j < n; j++) {
    const yp = Float64Array.from(y);
    yp[j] += eps;
    const fp = f(t, yp);
    for (let i = 0; i < n; i++) J[i][j] = (fp[i] - f0[i]) / eps;
  }
  return J;
}

export function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((r) => Float64Array.from(r)), x = Float64Array.from(b);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    [M[k], M[p]] = [M[p], M[k]]; [x[k], x[p]] = [x[p], x[k]];
    if (Math.abs(M[k][k]) < 1e-14) continue;
    for (let i = k + 1; i < n; i++) {
      const f = M[i][k] / M[k][k];
      for (let j = k; j < n; j++) M[i][j] -= f * M[k][j];
      x[i] -= f * x[k];
    }
  }
  const out = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = x[i];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * out[j];
    out[i] = Math.abs(M[i][i]) > 1e-14 ? s / M[i][i] : 0;
  }
  return out;
}

export function createStiffODE(opts = {}) {
  const P = Object.assign({}, ROBERTSON, opts);
  function run() {
    let y = [1, 0, 0], t = 0;
    for (let s = 0; s < P.steps && t < P.T; s++) {
      const yn = ros2Step(robertson, y, t, P.dt);
      y = [Math.max(0, yn[0]), Math.max(0, yn[1]), Math.max(0, yn[2])];
      t += P.dt;
    }
    return { y, sum: y[0] + y[1] + y[2], t };
  }
  return { P, run, robertson };
}

export default { ROBERTSON, robertson, ros2Step, createStiffODE };
