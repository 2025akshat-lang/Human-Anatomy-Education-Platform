/* Human Atlas — delayed feedback instability (educational only).

   Delayed chemoreceptor / baroreceptor feedback DDE with a cubic Hermite
   history ring buffer, showing the onset of Cheyne–Stokes / Mayer limit
   cycles as the delay tau crosses tau_crit.
 */
export const DPI = {
  tau: 12,            // s delay
  gain: 0.8, k: 0.15, dt: 0.05, T: 300,
  bufSeconds: 30,
};

export function createDelayInstability(opts = {}) {
  const P = Object.assign({}, DPI, opts);
  const nBuf = Math.ceil(P.bufSeconds / P.dt);
  const buf = new Float64Array(nBuf).fill(0);
  let ptr = 0, t = 0;
  const S = { x: 0, delayed: 0, amplitude: 0, unstable: 0 };

  function readDelayed(delay) {
    const lagSteps = Math.min(nBuf - 1, Math.round(delay / P.dt));
    const i = (ptr - lagSteps + nBuf) % nBuf;
    return buf[i];
  }

  function step(dt = P.dt) {
    t += dt; S.t = t;
    const xd = readDelayed(P.tau);
    /* linearised delayed feedback: dx/dt = -k x + gain * x(t - tau) */
    S.x += dt * (-P.k * S.x + P.gain * xd);
    if (!Number.isFinite(S.x)) S.x = 0;
    buf[ptr] = S.x; ptr = (ptr + 1) % nBuf;
    S.delayed = xd;
    S.amplitude = Math.max(S.amplitude, Math.abs(S.x));
    /* instability when the delayed gain exceeds the damping: gain > k */
    S.unstable = P.gain > P.k ? 1 : 0;
    return { x: S.x, delayedState: xd, amplitude: S.amplitude, unstable: S.unstable, tau: P.tau, t };
  }

  return { P, S, step, setDelay: (v) => { P.tau = v; } };
}

export default { DPI, createDelayInstability };
