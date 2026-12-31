/* Human Atlas — discrete LQR optimal control (educational only).

   For  x_{k+1} = A x_k + B u_k  and the cost  sum x' Q x + u' R u, the discrete
   Riccati recursion
       P_{k+1} = Q + A' P A - A' P B (R + B' P B)^-1 B' P A
   gives the optimal feedback gain  K = (R + B' P B)^-1 B' P A  and the
   closed-loop trajectory and cost.  Units: m, s, N.
 */
export const LQR = { mass: 1.0, dt: 0.05, Q: [[10, 0], [0, 1]], R: 1.0, x0: [1.0, 0.0], maxIter: 200 };

export function createLQR(opts = {}) {
  const P = Object.assign({}, LQR, opts);
  const S0 = { t: 0, x0: P.x0[0], x1: P.x0[1], gain0: 0, gain1: 0, cost: 0, riccatiIter: 0 };
  let S = Object.assign({}, S0);
  let Pmat = [[P.Q[0][0], P.Q[0][1]], [P.Q[1][0], P.Q[1][1]]];
  let x = P.x0.slice();

  function reset() { S = Object.assign({}, S0); Pmat = [[P.Q[0][0], P.Q[0][1]], [P.Q[1][0], P.Q[1][1]]]; x = P.x0.slice(); }

  const dt = P.dt;
  const A = [[1, dt], [0, 1]], B = [0, dt / P.mass];

  function matMul2(X, Y) {
    return [[X[0][0] * Y[0][0] + X[0][1] * Y[1][0], X[0][0] * Y[0][1] + X[0][1] * Y[1][1]],
      [X[1][0] * Y[0][0] + X[1][1] * Y[1][0], X[1][0] * Y[0][1] + X[1][1] * Y[1][1]]];
  }
  const AT = [[A[0][0], A[1][0]], [A[0][1], A[1][1]]];

  function riccatiStep() {
    const PA = matMul2(Pmat, A);
    const AP = matMul2(AT, Pmat);
    const APA = matMul2(AT, PA);
    /* B' P A */
    const BtPA = [B[0] * PA[0][0] + B[1] * PA[1][0], B[0] * PA[0][1] + B[1] * PA[1][1]];
    const BtPB = B[0] * (Pmat[0][0] * B[0] + Pmat[0][1] * B[1]) + B[1] * (Pmat[1][0] * B[0] + Pmat[1][1] * B[1]);
    const denom = Math.max(P.R + BtPB, 1e-12);
    Pmat = [[P.Q[0][0] + APA[0][0] - BtPA[0] * BtPA[0] / denom, P.Q[0][1] + APA[0][1] - BtPA[0] * BtPA[1] / denom],
      [P.Q[1][0] + APA[1][0] - BtPA[1] * BtPA[0] / denom, P.Q[1][1] + APA[1][1] - BtPA[1] * BtPA[1] / denom]];
    return { K: [BtPA[0] / denom, BtPA[1] / denom] };
  }

  function step(dtStep = 0.01) {
    S.t += dtStep;
    const { K } = riccatiStep();
    S.riccatiIter++;
    /* closed-loop step with the optimal feedback u = -K x */
    const u = -(K[0] * x[0] + K[1] * x[1]);
    const xn = [A[0][0] * x[0] + A[0][1] * x[1] + B[0] * u, A[1][0] * x[0] + A[1][1] * x[1] + B[1] * u];
    if (!Number.isFinite(xn[0]) || !Number.isFinite(xn[1])) { reset(); return { position: 0, velocity: 0, gain0: 0, gain1: 0, cost: 0, t: S.t }; }
    x = xn;
    S.cost += x[0] * P.Q[0][0] * x[0] + x[1] * P.Q[1][1] * x[1] + u * u * P.R;
    S.x0 = x[0]; S.x1 = x[1]; S.gain0 = K[0]; S.gain1 = K[1];
    return { position: S.x0, velocity: S.x1, gain0: S.gain0, gain1: S.gain1, cost: S.cost, t: S.t };
  }

  return { P, S, step, reset };
}

export default { LQR, createLQR };
