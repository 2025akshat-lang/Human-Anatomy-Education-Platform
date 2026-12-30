/* Human Atlas — stretch reflex loop (educational only).
   Muscle spindle Ia feedback + alpha–gamma coactivation. Units: deg, Hz, s. */
export const STRETCH = { kSpindle: 40, gain: 0.8, delay: 0.03, tauMuscle: 0.05, dt: 0.001, t: 0 };
export function createStretchReflex(opts = {}) {
  const P = Object.assign({}, STRETCH, opts);
  const S = { length: 0, spindle: 0, drive: 0, t: 0 };
  const hist = new Float64Array(Math.round(P.delay / P.dt) + 1);
  let hi = 0;
  function step(dt = P.dt) {
    const stretch = S.length;                              // current perturbation
    S.spindle = P.kSpindle * stretch;
    const delayed = hist[hi];
    hist[hi] = S.spindle;
    hi = (hi + 1) % hist.length;
    S.drive += dt * (P.gain * delayed - S.drive) / P.tauMuscle;
    S.t += dt;
    return { spindle: S.spindle, alphaDrive: S.drive, force: S.drive * 10, t: S.t };
  }
  return { P, S, step, setLength: (l) => { S.length = l; } };
}
export default { STRETCH, createStretchReflex };
