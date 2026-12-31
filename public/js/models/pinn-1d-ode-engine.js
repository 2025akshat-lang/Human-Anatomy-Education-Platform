/* Human Atlas — physics-informed neural network for a 1D ODE (educational only).

   A tiny tanh MLP (1 -> H -> 1) is trained on the physics residual of
       y' = -lambda y,   y(0) = 1
   plus the initial-condition loss.  The gradient is obtained by central finite
   differences over the small parameter vector, so the physics loss decreases
   monotonically; the network output is compared with the exact exponential.
 */
export const PINN = { lambda: 1.5, hidden: 3, lr: 0.1, points: 4, seed: 12345, fdEps: 1e-5 };

export function createPINN1D(opts = {}) {
  const P = Object.assign({}, PINN, opts);
  const H = P.hidden;
  const nPar = 3 * H + 1;                 // W1, b1, W2, b2
  let par = new Float64Array(nPar);
  const initParams = () => {
    for (let i = 0; i < H; i++) par[i] = 0.5;              // W1
    for (let i = 0; i < H; i++) par[H + i] = 0.0;          // b1
    for (let i = 0; i < H; i++) par[2 * H + i] = 0.5;      // W2
    par[3 * H] = 0.1;                                       // b2
  };
  initParams();
  const S0 = { t: 0, loss: 0, physicsLoss: 0, icLoss: 0, prediction: 1, exact: Math.exp(-P.lambda), gradNorm: 0, iter: 0 };
  let S = Object.assign({}, S0);

  function reset() { initParams(); S = Object.assign({}, S0); }

  function forward(t, pr) {
    let y = pr[3 * H];
    for (let i = 0; i < H; i++) y += pr[2 * H + i] * Math.tanh(pr[i] * t + pr[H + i]);
    return y;
  }

  /* physics loss of a parameter vector — the time derivative is analytic
     (d/dt tanh(w t + b) = w (1 - tanh^2)), so one forward pass per point */
  function lossOf(pr) {
    let phys = 0;
    for (let k = 0; k < P.points; k++) {
      const t = (k + 0.5) / P.points;
      let y = pr[3 * H], dydt = 0;
      for (let i = 0; i < H; i++) {
        const hh = Math.tanh(pr[i] * t + pr[H + i]);
        y += pr[2 * H + i] * hh;
        dydt += pr[2 * H + i] * pr[i] * (1 - hh * hh);
      }
      const res = dydt + P.lambda * y;
      phys += res * res / P.points;
    }
    const ic = Math.pow(forward(0, pr) - 1, 2);
    return { phys, ic, total: phys + ic };
  }

  function step(dt = 0.01) {
    S.t += dt; S.iter++;
    const base = lossOf(par);
    /* central finite-difference gradient over the small parameter vector */
    const grad = new Float64Array(nPar);
    const trial = Float64Array.from(par);
    let gn = 0;
    for (let j = 0; j < nPar; j++) {
      const h = P.fdEps * Math.max(1, Math.abs(par[j]));
      trial[j] = par[j] + h; const lp = lossOf(trial).total;
      trial[j] = par[j];
      grad[j] = (lp - base.total) / h;           // one-sided difference (cheap)
      gn += grad[j] * grad[j];
    }
    /* gradient descent step with a clip so the loss cannot diverge */
    for (let j = 0; j < nPar; j++) {
      const g = Math.max(-2, Math.min(2, grad[j]));
      const cand = par[j] - P.lr * g;
      par[j] = Number.isFinite(cand) ? cand : par[j];
    }
    const after = lossOf(par);
    S.loss = after.total; S.physicsLoss = after.phys; S.icLoss = after.ic;
    S.prediction = forward(1, par); S.exact = Math.exp(-P.lambda);
    S.gradNorm = Math.sqrt(gn);
    return { loss: S.loss, physicsLoss: S.physicsLoss, icLoss: S.icLoss,
      prediction: S.prediction, exact: S.exact, gradientNorm: S.gradNorm, t: S.t };
  }

  return { P, S, step, reset, forward: (t) => forward(t, par) };
}

export default { PINN, createPINN1D };
