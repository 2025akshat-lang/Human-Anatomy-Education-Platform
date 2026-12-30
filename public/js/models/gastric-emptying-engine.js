/* Human Atlas — gastric emptying (educational only).

   Lag-phase power-exponential (Siegel) emptying:
       f(t) = 1 - (1 - exp(-k t))^beta
   with a liquid (no lag) vs solid (lag phase) cascade and a gastric volume ODE
   cascade.  Units: min, mL, 1/min.
 */
export const GASTRIC = {
  V0: 500,            // mL initial gastric volume
  k: 0.03,            // 1/min emptying rate constant
  beta: 2.0,          // shape exponent (1 = simple exponential, >1 = lag phase)
  dt: 0.25,           // min
};

export function siegelFraction(t, p = GASTRIC) {
  return 1 - Math.pow(1 - Math.exp(-p.k * t), p.beta);
}

export function createGastricEmptying(opts = {}) {
  const P = Object.assign({}, GASTRIC, opts);
  const S = { V: P.V0, t: 0 };

  function step(dt = P.dt) {
    const frac = siegelFraction(S.t + dt, P) - siegelFraction(S.t, P);
    S.V = Math.max(0, S.V - P.V0 * frac);
    S.t += dt;
    return S.V;
  }

  function curve(minutes = 240, dt = P.dt) {
    S.V = P.V0; S.t = 0;
    const n = Math.round(minutes / dt);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = step(dt);
    return out;
  }

  /* half-emptying time */
  function t50() {
    for (let t = 0; t < 600; t += 0.5) if (siegelFraction(t, P) >= 0.5) return t;
    return NaN;
  }

  return { P, S, step, curve, t50, fraction: (t) => siegelFraction(t, P) };
}

export default { GASTRIC, siegelFraction, createGastricEmptying };
