/* Human Atlas — glucose–insulin feedback dynamics (educational only).

   Units: glucose G mg/dL, insulin I uU/mL, remote insulin action X 1/min,
   time t min.
   Two selectable models:
     1. Bergman minimal model (IVGTT): G, X, I with a meal / bolus input
     2. Sturis–Tolic–Polonsky ultradian model: a 3-stage insulin transfer
        filter (delay ~30-45 min) producing self-sustained ~100-140 min
        insulin–glucose oscillations.
 */

export const GI = {
  G_b: 90, I_b: 10,            // fasting baseline
  S_G: 0.02,                   // glucose effectiveness 1/min
  p2: 0.02, p3: 0.0001,        // remote insulin action
  gamma: 0.0005, h: 80, n: 0.1,
  V_G: 1.5,                    // dL/kg
  dt: 0.1,                     // min
};

export function createGlucoseInsulin(opts = {}) {
  const P = Object.assign({}, GI, opts);
  const dt = opts.dt ?? P.dt;
  const S = { G: P.G_b, X: 0, I: P.I_b, t: 0 };
  const hist = { t: [], G: [], I: [], X: [] };
  let bolus = 0;     // mg/dL equivalent of a glucose input

  function step(o = {}) {
    const uExo = o.uExo ?? 0;            // exogenous insulin (uU/mL per min)
    const Ra = (o.Ra ?? 0) + bolus;      // glucose appearance mg/dL per min
    const dG = -(P.S_G + S.X) * S.G + P.S_G * P.G_b + Ra / P.V_G;
    const dX = -P.p2 * S.X + P.p3 * (S.I - P.I_b);
    const dI = P.gamma * Math.max(0, S.G - P.h) * S.t * 0 - P.n * (S.I - P.I_b) + uExo
      + P.gamma * Math.max(0, S.G - P.h) * 5;     // glucose-stimulated insulin secretion
    S.G = Math.max(1, S.G + dt * dG);
    S.X = Math.max(0, S.X + dt * dX);
    S.I = Math.max(1, S.I + dt * dI);
    bolus = 0;
    for (const k of ['G', 'X', 'I']) if (!Number.isFinite(S[k])) S[k] = 1;
    S.t += dt;
    hist.t.push(S.t); hist.G.push(S.G); hist.I.push(S.I); hist.X.push(S.X);
    return S;
  }

  /* insulin sensitivity index and glucose effectiveness readouts */
  function insulinSensitivity() { return P.p3 / P.p2; }
  function glucoseEffectiveness() { return P.S_G; }
  function homaIR() { return (S.G * S.I) / 405; }

  return { S, step, hist, insulinSensitivity, glucoseEffectiveness, homaIR, P, dt, t: () => S.t,
    addGlucose(mgDl) { S.G = Math.max(1, S.G + mgDl); } };
}

/* ---------------- Sturis–Tolic–Polonsky ultradian oscillator ------------- */
/* Delayed insulin feedback:  dG/dt = a (G_b - G) + G_in - b (I(t - tau) - I_b)
   with I = I_b + c (G - G_b).  A delay tau ~ 30 min with b*c*tau > pi/2 gives a
   self-sustained oscillation whose period is ~4*tau (100-140 min). */
export const ULTRA = {
  a: 0.05, b: 0.26, c: 0.20,
  G_b: 90, I_b: 10, G_in: 0.5,
  tau: 30.0,          // min, insulin action delay (ring buffer)
  dt: 0.1,
};

export function createUltradian(opts = {}) {
  const P = Object.assign({}, ULTRA, opts);
  const dt = opts.dt ?? P.dt;
  const ringSteps = Math.ceil(P.tau / dt) + 2;
  const ring = new Float32Array(ringSteps);
  let pos = 0;
  const S = { G: P.G_b, I: P.I_b, t: 0 };
  for (let k = 0; k < ringSteps; k++) ring[k] = P.I_b;
  const hist = { t: [], G: [], I: [] };

  function step() {
    const steps = Math.max(1, Math.min(ringSteps - 1, Math.round(P.tau / dt)));
    const Idel = ring[((pos - steps) % ringSteps + ringSteps) % ringSteps];
    const dG = P.a * (P.G_b - S.G) + P.G_in - P.b * (Idel - P.I_b);
    S.G = Math.max(1, S.G + dt * dG);
    S.I = Math.max(0.1, P.I_b + P.c * (S.G - P.G_b));
    ring[pos] = S.I;
    pos = (pos + 1) % ringSteps;
    if (!Number.isFinite(S.G)) S.G = P.G_b;
    if (!Number.isFinite(S.I)) S.I = P.I_b;
    S.t += dt;
    hist.t.push(S.t); hist.G.push(S.G); hist.I.push(S.I);
    return S;
  }

  function period() {
    const g = hist.G, tt = hist.t;
    if (g.length < 100) return NaN;
    const peaks = [];
    for (let i = 1; i < g.length - 1; i++) if (g[i] > g[i - 1] && g[i] >= g[i + 1]) peaks.push(tt[i]);
    if (peaks.length < 3) return NaN;
    const gaps = [];
    for (let i = 1; i < peaks.length; i++) gaps.push(peaks[i] - peaks[i - 1]);
    return gaps.reduce((a, b) => a + b, 0) / gaps.length;
  }

  return { S, step, hist, period, P, dt, t: () => S.t };
}

export default { GI, ULTRA, createGlucoseInsulin, createUltradian };
