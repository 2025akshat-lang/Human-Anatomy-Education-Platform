/* Human Atlas — Hodgkin–Huxley axon patch (educational only).

   Single-compartment Hodgkin–Huxley membrane with Rush–Larsen exponential
   gating updates, a refractory-period tracker and Taylor-guarded rate
   singularities near V = -40 mV and V = -55 mV.  Units: mV, ms, uA/cm^2.
 */
export const HH = {
  C_m: 1.0,             // uF/cm^2
  gNa: 120, gK: 36, gL: 0.3,   // mS/cm^2
  ENa: 50, EK: -77, EL: -54.4, // mV
  I_stim: 10,           // uA/cm^2
  tStim: 1.0,           // ms
  dt: 0.01,             // ms
  V_rest: -65,          // mV
};

/* Hodgkin–Huxley rate functions with Taylor-guarded singularities */
export function alphaM(V) { const x = V + 40; return Math.abs(x) < 1e-6 ? 1.0 : 0.1 * x / (1 - Math.exp(-x / 10)); }
export function betaM(V) { return 4 * Math.exp(-(V + 65) / 18); }
export function alphaH(V) { return 0.07 * Math.exp(-(V + 65) / 20); }
export function betaH(V) { const x = V + 35; return Math.abs(x) < 1e-6 ? 1.0 : 1 / (1 + Math.exp(-x / 10)); }
export function alphaN(V) { const x = V + 55; return Math.abs(x) < 1e-6 ? 0.1 : 0.01 * x / (1 - Math.exp(-x / 10)); }
export function betaN(V) { return 0.125 * Math.exp(-(V + 65) / 80); }

export function createHHNeuron(opts = {}) {
  const P = Object.assign({}, HH, opts);
  const S = { V: P.V_rest, m: 0.05, h: 0.6, n: 0.32, t: 0, refractory: 0, spikes: 0 };

  function step(dt = P.dt) {
    const V = S.V;
    const INa = P.gNa * Math.pow(S.m, 3) * S.h * (V - P.ENa);
    const IK = P.gK * Math.pow(S.n, 4) * (V - P.EK);
    const IL = P.gL * (V - P.EL);
    const I = (S.t < P.tStim ? P.I_stim : 0) - INa - IK - IL;
    S.V += dt * I / P.C_m;
    /* Rush–Larsen exponential gating */
    const inf = (a, b) => a / Math.max(a + b, 1e-12);
    const tau = (a, b) => 1 / Math.max(a + b, 1e-12);
    S.m = inf(alphaM(V), betaM(V)) + (S.m - inf(alphaM(V), betaM(V))) * Math.exp(-dt / tau(alphaM(V), betaM(V)));
    S.h = inf(alphaH(V), betaH(V)) + (S.h - inf(alphaH(V), betaH(V))) * Math.exp(-dt / tau(alphaH(V), betaH(V)));
    S.n = inf(alphaN(V), betaN(V)) + (S.n - inf(alphaN(V), betaN(V))) * Math.exp(-dt / tau(alphaN(V), betaN(V)));
    if (S.V > 0 && S.refractory <= 0) { S.spikes++; S.refractory = 2.0; }   // 2 ms absolute refractory
    S.refractory = Math.max(0, S.refractory - dt);
    if (!Number.isFinite(S.V)) S.V = P.V_rest;
    S.t += dt;
    return S.V;
  }

  function run(ms = 50, dt = P.dt) {
    const n = Math.round(ms / dt);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = step(dt);
    return out;
  }

  return { P, S, step, run };
}

export default { HH, alphaM, betaM, alphaH, betaH, alphaN, betaN, createHHNeuron };
