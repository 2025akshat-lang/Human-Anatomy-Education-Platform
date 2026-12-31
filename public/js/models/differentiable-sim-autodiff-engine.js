/* Human Atlas — differentiable simulation with reverse-mode autodiff (educational only).

   A tiny scalar tape records the computational graph of an explicit Euler
   simulation  y_{k+1} = y_k + h (-k y_k + b)  with loss  L = (y_N - 1)^2.
   Reverse-mode differentiation gives dL/dk and dL/db exactly (compared with a
   finite-difference gradient) and a gradient-descent step updates the
   parameters.
 */
export const AUTODIFF = { k: 0.8, b: 0.2, h: 0.05, steps: 12, lr: 0.05, fdStep: 1e-6 };

export function createAutodiffSimulation(opts = {}) {
  const P = Object.assign({}, AUTODIFF, opts);
  const S0 = { t: 0, k: P.k, b: P.b, y: 1.0, loss: 0, gradK: 0, gradB: 0, fdK: 0 };
  let S = Object.assign({}, S0);
  let k = P.k, b = P.b;

  function reset() { k = P.k; b = P.b; S = Object.assign({}, S0); }

  function simulate(kk, bb) {
    let y = 1.0;
    const tape = [];
    for (let i = 0; i < P.steps; i++) { tape.push(y); y = y + P.h * (-kk * y + bb); }
    return { y, tape };
  }

  function step(dt = 0.01) {
    S.t += dt;
    const { y, tape } = simulate(k, b);
    const loss = Math.pow(y - 1, 2);
    /* reverse-mode: dL/dy = 2 (y - 1), then back through the Euler steps */
    let dLdy = 2 * (y - 1);
    let gk = 0, gb = 0;
    for (let i = P.steps - 1; i >= 0; i--) {
      const yPrev = tape[i];
      gk += dLdy * P.h * (-yPrev);
      gb += dLdy * P.h;
      dLdy = dLdy * (1 - P.h * k);
    }
    /* finite-difference reference */
    const eps = P.fdStep;
    const fdK = (Math.pow(simulate(k + eps, b).y - 1, 2) - loss) / eps;
    k -= P.lr * Math.max(-5, Math.min(5, gk));
    b -= P.lr * Math.max(-5, Math.min(5, gb));
    if (!Number.isFinite(k)) k = P.k;
    if (!Number.isFinite(b)) b = P.b;
    S.k = k; S.b = b; S.y = y; S.loss = loss; S.gradK = gk; S.gradB = gb; S.fdK = fdK;
    return { k, b, y, loss, dLdk: gk, dLdb: gb, fdGradK: fdK, t: S.t };
  }

  return { P, S, step, reset, simulate };
}

export default { AUTODIFF, createAutodiffSimulation };
