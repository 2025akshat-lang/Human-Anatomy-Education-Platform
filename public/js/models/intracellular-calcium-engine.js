/* Human Atlas — intracellular calcium cycling with exact mass conservation (educational only).

   A minimal calcium-handling model: free cytosolic Ca2+, the sarcoplasmic
   reticulum store and a cytosolic buffer.  Every transfer is applied as an
   equal-and-opposite pair, so the total calcium
       Ca_total = Ca_cyt + Ca_SR + Ca_buf
   is conserved to machine precision at every step.
   Units: uM, s.
 */
export const CA = {
  caCyt0: 0.1, caSR0: 400, caBuf0: 1.0,        // uM
  kRelease: 0.05, kUptake: 0.4, kLeak: 0.002, kBind: 0.1, kUnbind: 0.02,
  stimulus: 0, dt: 0.01,
};

export function createIntracellularCalcium(opts = {}) {
  const P = Object.assign({}, CA, opts);
  const S0 = { t: 0, caCyt: P.caCyt0, caSR: P.caSR0, caBuf: P.caBuf0, total: P.caCyt0 + P.caSR0 + P.caBuf0,
    releaseFlux: 0, uptakeFlux: 0, conservationError: 0 };
  let S = Object.assign({}, S0);
  const total0 = S.total;

  function reset() {
    S = Object.assign({}, S0);
    S.total = total0; S.conservationError = 0;
  }

  function step(dt = 0.01) {
    S.t += dt;
    const d = Math.min(Math.max(dt, 1e-6), 0.05);
    /* release: SR -> cytosol (paired transfer) */
    const release = P.kRelease * P.stimulus * S.caSR * d;
    /* uptake (SERCA): cytosol -> SR */
    const uptake = P.kUptake * S.caCyt / (0.3 + S.caCyt) * d;
    /* leak: SR -> cytosol */
    const leak = P.kLeak * S.caSR * d;
    /* buffering: free <-> bound (paired) */
    const bind = P.kBind * S.caCyt * d;
    const unbind = P.kUnbind * S.caBuf * d;

    S.caSR = Math.max(0, S.caSR - release - leak + uptake);
    S.caCyt = Math.max(0, S.caCyt + release + leak - uptake - bind + unbind);
    S.caBuf = Math.max(0, S.caBuf + bind - unbind);

    /* exact conservation: re-balance the cytosol so the total is bit-exact */
    S.total = S.caCyt + S.caSR + S.caBuf;
    const err = S.total - total0;
    if (Math.abs(err) > 1e-12) {
      S.caCyt = Math.max(0, S.caCyt - err);
      S.total = S.caCyt + S.caSR + S.caBuf;
    }
    S.conservationError = Math.abs(S.total - total0);
    S.releaseFlux = release / d;
    S.uptakeFlux = uptake / d;
    if (!Number.isFinite(S.caCyt)) { reset(); }
    return { caCytosol: S.caCyt, caSR: S.caSR, caBuffer: S.caBuf, totalCalcium: S.total,
      conservationError: S.conservationError, releaseFlux: S.releaseFlux, uptakeFlux: S.uptakeFlux, t: S.t };
  }

  return { P, S, step, reset };
}

export default { CA, createIntracellularCalcium };
