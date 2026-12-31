/* Human Atlas — discretization error and Richardson extrapolation (educational only).

   Integrates the same decay ODE  y' = -lambda y  with a coarse step h and a
   fine step h/2, compares both against the exact solution and estimates the
   observed order of accuracy  p = log2(|e_h| / |e_h/2|)  together with the
   Richardson-extrapolated value  y_R = y_h2 + (y_h2 - y_h) / (2^p - 1).
 */
export const RICH = { lambda: 2.0, y0: 1.0, horizon: 1.0, maxStep: 1e-3 };

export function createRichardson(opts = {}) {
  const P = Object.assign({}, RICH, opts);
  const S0 = { t: 0, yCoarse: P.y0, yFine: P.y0, exact: P.y0, errCoarse: 0, errFine: 0, order: 0, richardson: P.y0, nCoarse: 0, nFine: 0 };
  let S = Object.assign({}, S0);
  let h = 0.05;

  function reset() { S = Object.assign({}, S0); h = 0.05; }
  function exactAt(t) { return P.y0 * Math.exp(-P.lambda * t); }

  /* step(dt) advances the coarse/fine pair by one coarse step of size h = dt
     (the fine solution takes two half-steps). */
  function step(dt = 0.01) {
    const hh = Math.min(Math.max(dt, 1e-6), P.maxStep * 50);
    /* coarse: one Euler step of size hh */
    S.yCoarse += hh * (-P.lambda * S.yCoarse);
    /* fine: two Euler half-steps */
    S.yFine += (hh / 2) * (-P.lambda * S.yFine);
    S.yFine += (hh / 2) * (-P.lambda * S.yFine);
    S.nCoarse += 1; S.nFine += 2;
    S.t += hh;
    S.exact = exactAt(S.t);
    S.errCoarse = Math.abs(S.yCoarse - S.exact);
    S.errFine = Math.abs(S.yFine - S.exact);
    const ratio = S.errFine > 1e-16 ? S.errCoarse / S.errFine : 2;
    S.order = ratio > 0 && Number.isFinite(ratio) ? Math.max(0, Math.min(8, Math.log2(ratio))) : 1;
    const denom = Math.pow(2, S.order) - 1;
    S.richardson = S.yFine + (S.yFine - S.yCoarse) / (denom > 1e-9 ? denom : 1);
    if (!Number.isFinite(S.richardson)) S.richardson = S.yFine;
    if (!Number.isFinite(S.yCoarse)) { reset(); }
    return { yCoarse: S.yCoarse, yFine: S.yFine, exact: S.exact, errCoarse: S.errCoarse,
      errFine: S.errFine, observedOrder: S.order, richardson: S.richardson, t: S.t };
  }

  return { P, S, step, reset, get h() { return h; } };
}

export default { RICH, createRichardson };
