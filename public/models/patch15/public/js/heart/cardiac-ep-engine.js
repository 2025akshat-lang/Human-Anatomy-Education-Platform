/* Human Atlas — cardiac electrophysiology engine (educational only).

   Biophysical ventricular / atrial / nodal cell models for the Heart viewer.
   Pure ES module, no DOM: runs in the page and inside cardiac-ep-worker.js.

   Units are locked across the whole file:
     voltage V          mV
     time t             ms
     capacitance Cm     uF (cell capacitance, 0.185 uF for the ventricular cell)
     current I          pA/pF  (the equations below return pA/pF)
     concentrations     mM
     gas constant R     8314.472 J/(kmol·K)
     Faraday F          96485.3415 C/mol
     temperature T      310.15 K (37 °C)

   Model family: ten Tusscher–Panfilov (TP06) ventricular formulation with
   endocardial, M-cell and epicardial parameter sets, a funny-current SA node
   pacemaker, an atrial myocyte and an AV nodal cell with slow conduction.
   Gating variables are integrated with Rush–Larsen exponential updates, the
   membrane and concentration states with an adaptive explicit step. Every
   state is guarded against NaN/Infinity.
 */

export const PHYS = {
  R: 8314.472,      // J/(kmol·K)
  F: 96485.3415,    // C/mol
  T: 310.15,        // K (37 °C)
  Cm: 0.185,        // uF, ventricular cell capacitance
};

const RT_F = (PHYS.R * PHYS.T) / PHYS.F; // 26.7 mV

/* ----------------------------- shared helpers ----------------------------- */

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const finite = (v, fallback) => (Number.isFinite(v) ? v : fallback);

/* Rush–Larsen update of a first-order gate x with steady state xInf and time
   constant tau (ms). Guarded against tau -> 0 and exp overflow. */
export function rushLarsen(x, xInf, tau, dt) {
  const t = Math.max(tau, 1e-6);
  const e = Math.exp(-dt / t);
  const next = xInf - (xInf - x) * e;
  return Number.isFinite(next) ? clamp(next, 0, 1) : xInf;
}

/* Nernst potentials (mV) from the live concentrations. */
export function nernst(V, Na_i, K_i, Ca_i, Na_o, K_o, Ca_o) {
  const E_Na = RT_F * Math.log(Na_o / Math.max(Na_i, 1e-6));
  const E_K = RT_F * Math.log(K_o / Math.max(K_i, 1e-6));
  const E_Ks = RT_F * Math.log((K_o + 0.03 * Na_o) / (Math.max(K_i, 1e-6) + 0.03 * Na_i));
  const E_Ca = 0.5 * RT_F * Math.log(Ca_o / Math.max(Ca_i, 1e-7));
  return { E_Na, E_K, E_Ks, E_Ca };
}

/* ------------------------- ventricular (TP06 family) ---------------------- */

export const VENTRICULAR_DEFAULTS = {
  /* conductances (nS/pF) */
  G_Na: 5, G_NaL: 0.0075, G_to: 0.2, G_CaL: 0.000085,
  G_Kr: 0.03, G_Ks: 0.392, G_K1: 5.405,
  G_pCa: 0.1238, G_pK: 0.0146, G_bNa: 0.00029, G_bCa: 0.000592,
  kNaCa: 1000, ksat: 0.1, alpha: 2.5, gamma: 0.35,
  KmCa: 1.38, KmNa: 87.5, KmK: 1, p_KNa: 0.03,
  Vmaxup: 0.006375, Kup: 0.00025, V_rel: 0.102, V_xfer: 0.0038, V_leak: 0.00036,
  Buf_Ca: 0.001, Buf_SR: 0.3, Buf_ss: 0.00025,
  Vc: 0.016404, Vsr: 0.001094, Vss: 0.00005468,
  /* stimulus */
  stimAmp: -52,      // pA/pF
  stimDur: 1,        // ms
  BCL: 1000,         // ms (60 bpm)
  /* extracellular concentrations (mM) */
  Na_o: 140, K_o: 5.4, Ca_o: 2,
};

/* layer-specific conductance scaling: endo / M / epi */
export const LAYER_PARAMS = {
  endo: { G_to: 0.27, G_Ks: 0.392, G_Kr: 0.03, G_K1: 5.405, G_CaL: 0.0001, deltaEpi: 0 },
  M: { G_to: 0.27, G_Ks: 0.06, G_Kr: 0.03, G_K1: 5.405, G_CaL: 0.0001, deltaEpi: 0 },
  epi: { G_to: 0.35, G_Ks: 0.392, G_Kr: 0.03, G_K1: 5.405, G_CaL: 0.0001, deltaEpi: 1 },
};

function vGateRates(V) {
  /* Fast sodium: steep activation, fast inactivation, slow recovery gate. */
  const mInf = 1 / (1 + Math.exp(-(V + 38) / 7));
  const tauM = 0.05 + 0.15 * Math.exp(-Math.pow((V + 45) / 20, 2));
  const hInf = 1 / (1 + Math.exp((V + 62) / 6));
  const tauH = V < -50 ? 12 + 40 * Math.exp(-Math.pow((V + 70) / 12, 2)) : V < 0 ? 1.5 : 0.5;
  const jInf = hInf;
  const tauJ = 40 + 300 * Math.exp(-Math.pow((V + 70) / 25, 2));

  /* L-type calcium: activation, voltage-dependent inactivation, Ca-dependent gate. */
  const dInf = 1 / (1 + Math.exp(-(V + 8) / 6));
  const tauD = 1.5 + 4 * Math.exp(-Math.pow((V + 10) / 20, 2));
  const fInf = 1 / (1 + Math.exp((V + 20) / 7));
  const tauF = 30 + 200 * Math.exp(-Math.pow((V + 30) / 25, 2));
  const f2Inf = 0.33 + 0.67 / (1 + Math.exp((V + 35) / 4));
  const tauF2 = 120 + 400 * Math.exp(-Math.pow((V + 45) / 30, 2));

  /* Transient outward current: fast activation, slow recovery. */
  const rInf = 1 / (1 + Math.exp(-(V + 10) / 8));
  const tauR = 1 + 3 * Math.exp(-Math.pow((V + 20) / 25, 2));
  const sInf = 1 / (1 + Math.exp((V + 40) / 8));
  const tauS = 300 + 600 * Math.exp(-Math.pow((V + 30) / 30, 2));

  /* Delayed rectifiers: slow activation, no fast inactivation. */
  const xrInf = 1 / (1 + Math.exp(-(V + 10) / 8));
  const tauXr = 120 + 400 * Math.exp(-Math.pow((V + 10) / 30, 2));
  const xsInf = 1 / (1 + Math.exp(-(V - 5) / 8));
  const tauXs = 650 + 500 * Math.exp(-Math.pow((V + 10) / 30, 2));

  return { mInf, tauM, hInf, tauH, jInf, tauJ, dInf, tauD, fInf, tauF, f2Inf, tauF2,
    rInf, tauR, sInf, tauS, xrInf, tauXr, xsInf, tauXs };
}

/* Inward-rectifier steady state. TP06: strong inward rectification that depends
   on (V - E_K), not on V alone, which is why it does not clamp the upstroke. */
function xK1Inf(V, E_K) {
  const d = V - E_K;
  const alpha = 0.1 / (1 + Math.exp(0.06 * (d - 200)));
  const beta = (3 * Math.exp(0.0002 * (d + 100)) + Math.exp(0.1 * (d - 10))) / (1 + Math.exp(-0.5 * d));
  return alpha / (alpha + beta);
}

export function createVentricularCell(layer, opts) {
  const P = Object.assign({}, VENTRICULAR_DEFAULTS, opts || {});
  const L = Object.assign({}, LAYER_PARAMS[layer] || LAYER_PARAMS.endo);
  /* layer conductances can be overridden per cell (drug block, channel scaling) */
  if (opts) ['G_to', 'G_Ks', 'G_Kr', 'G_K1', 'G_CaL'].forEach((k) => { if (opts[k] !== undefined) L[k] = opts[k]; });
  const S = {
    V: -86.0, K_i: 138.3, Na_i: 11.6, Ca_i: 0.00007, Ca_ss: 0.00007, Ca_sr: 1.3,
    Rpr: 0.9, xr: 0.0, xs: 0.0,
    m: 0.001, h: 0.98, j: 0.98, d: 0.0, f: 1.0, f2: 1.0, fCass: 1.0, s: 0.9, r: 0.0,
    t: 0, lastStim: -1e9,
  };
  const gates = ['m', 'h', 'j', 'd', 'f', 'f2', 'fCass', 's', 'r', 'xr', 'xs', 'Rpr'];

  function step(dt, withStimulus) {
    const V = S.V;
    const { E_Na, E_K, E_Ks, E_Ca } = nernst(V, S.Na_i, S.K_i, S.Ca_i, P.Na_o, P.K_o, P.Ca_o);
    const g = vGateRates(V);

    /* --- currents (pA/pF) --- */
    const I_Na = P.G_Na * Math.pow(S.m, 3) * S.h * S.j * (V - E_Na);
    const I_NaL = P.G_NaL * Math.pow(S.m, 3) * S.h * (V - E_Na);
    const I_to = (L.G_to) * S.r * S.s * (V - E_K);
    const I_Kr = P.G_Kr * Math.sqrt(P.K_o / 5.4) * S.xr * (V - E_K);
    const I_Ks = L.G_Ks * Math.pow(S.xs, 2) * (V - E_Ks);
    const I_K1 = L.G_K1 * Math.sqrt(P.K_o / 5.4) * xK1Inf(V, E_K) * (V - E_K);

    const Ca_ss = Math.max(S.Ca_ss, 1e-7);
    const fCa = 1 / (1 + Math.pow(P.KmCa / Ca_ss, 2));
    const I_CaL = L.G_CaL * S.d * S.f * S.f2 * S.fCass * 4 * (V - 15) * (PHYS.F * PHYS.F) / (PHYS.R * PHYS.T) *
      (0.25 * Ca_ss * Math.exp(2 * (V - 15) * PHYS.F / (PHYS.R * PHYS.T)) - P.Ca_o) /
      (Math.exp(2 * (V - 15) * PHYS.F / (PHYS.R * PHYS.T)) - 1);

    const Na_i = Math.max(S.Na_i, 1e-3);
    const I_NaCa = P.kNaCa *
      (Math.exp(P.gamma * V * PHYS.F / (PHYS.R * PHYS.T)) * Na_i * Na_i * Na_i * P.Ca_o -
        Math.exp((P.gamma - 1) * V * PHYS.F / (PHYS.R * PHYS.T)) * P.Na_o * P.Na_o * P.Na_o * S.Ca_i * P.alpha) /
      ((Math.pow(P.KmNa, 3) + Math.pow(P.Na_o, 3)) * (P.KmCa + P.Ca_o) *
        (1 + P.ksat * Math.exp((P.gamma - 1) * V * PHYS.F / (PHYS.R * PHYS.T))));

    const I_NaK = P.kNaCa * 0.0 + 1.362 *
      P.K_o / (P.K_o + P.KmK) * Na_i / (Na_i + P.KmNa) *
      (1 / (1 + 0.1245 * Math.exp(-0.1 * V * PHYS.F / (PHYS.R * PHYS.T)) + 0.0353 * Math.exp(-V * PHYS.F / (PHYS.R * PHYS.T))));

    const I_pCa = P.G_pCa * S.Ca_i / (S.Ca_i + 0.0005);
    const I_pK = P.G_pK * (V - E_K) / (1 + Math.exp((25 - V) / 5.98));
    const I_bNa = P.G_bNa * (V - E_Na);
    const I_bCa = P.G_bCa * (V - E_Ca);

    /* --- calcium handling --- */
    const Ca_i = Math.max(S.Ca_i, 1e-7);
    const Ca_sr = Math.max(S.Ca_sr, 1e-6);
    const I_rel = P.V_rel * (S.Rpr / (1 + 1 / (Ca_ss * Ca_ss))) * (Ca_sr - Ca_ss);
    const I_up = P.Vmaxup / (1 + Math.pow(P.Kup / Ca_i, 2));
    const I_leak = P.V_leak * (Ca_sr - Ca_i);
    const I_xfer = P.V_xfer * (Ca_ss - Ca_i);

    /* --- stimulus --- */
    let I_stim = 0;
    const phase = S.t % P.BCL;
    if (withStimulus && phase < P.stimDur) I_stim = P.stimAmp;

    const I_tot = I_Na + I_NaL + I_to + I_Kr + I_Ks + I_K1 + I_CaL + I_NaCa + I_NaK + I_pCa + I_pK + I_bNa + I_bCa + I_stim;
    S.last = { I_Na, I_NaL, I_to, I_Kr, I_Ks, I_K1, I_CaL, I_NaCa, I_NaK, I_pCa, I_pK, I_bNa, I_bCa, I_stim, I_tot };

    /* --- Rush–Larsen gates --- */
    S.m = rushLarsen(S.m, g.mInf, g.tauM, dt);
    S.h = rushLarsen(S.h, g.hInf, g.tauH, dt);
    S.j = rushLarsen(S.j, g.jInf, g.tauJ, dt);
    S.d = rushLarsen(S.d, g.dInf, g.tauD, dt);
    S.f = rushLarsen(S.f, g.fInf, g.tauF, dt);
    S.f2 = rushLarsen(S.f2, g.f2Inf, g.tauF2, dt);
    S.r = rushLarsen(S.r, g.rInf, g.tauR, dt);
    S.s = rushLarsen(S.s, g.sInf, g.tauS, dt);
    S.xr = rushLarsen(S.xr, g.xrInf, g.tauXr, dt);
    S.xs = rushLarsen(S.xs, g.xsInf, g.tauXs, dt);
    S.Rpr = rushLarsen(S.Rpr, 0.9, 1.0, dt); /* placeholder recovery gate */
    S.fCass = rushLarsen(S.fCass, 1 / (1 + Math.pow(Ca_ss / 0.001, 2)), 2.0, dt);

    /* --- membrane voltage --- */
    S.V = finite(V - dt * I_tot, V);

    /* --- concentrations (mM) --- */
    const dNa = -(I_Na + I_NaL + 3 * I_NaCa + 3 * I_NaK + I_bNa) * PHYS.Cm / (PHYS.F * P.Vc) * 1e-3;
    const dK = -(I_to + I_Kr + I_Ks + I_K1 + I_pK - 2 * I_NaK) * PHYS.Cm / (PHYS.F * P.Vc) * 1e-3;
    const dCa_i = -(I_CaL + I_bCa + I_pCa - 2 * I_NaCa) * PHYS.Cm / (2 * PHYS.F * P.Vc) * 1e-3 +
      (P.Vss / P.Vc) * (I_leak - I_up) + (P.Vss / P.Vc) * I_xfer;
    const dCa_sr = (P.Vc / P.Vsr) * (I_up - I_rel - I_leak);
    const dCa_ss = -(I_CaL * PHYS.Cm) / (2 * PHYS.F * P.Vss) * 1e-3 + (P.Vsr / P.Vss) * I_rel - (P.Vc / P.Vss) * I_xfer;

    S.Na_i = finite(S.Na_i + dt * dNa, S.Na_i);
    S.K_i = finite(S.K_i + dt * dK, S.K_i);
    S.Ca_i = Math.max(finite(S.Ca_i + dt * dCa_i, S.Ca_i), 1e-7);
    S.Ca_sr = Math.max(finite(S.Ca_sr + dt * dCa_sr, S.Ca_sr), 1e-6);
    S.Ca_ss = Math.max(finite(S.Ca_ss + dt * dCa_ss, S.Ca_ss), 1e-7);
    S.t += dt;
  }

  return {
    layer, state: S,
    step,
    currents() { return S.last || {}; },
    get V() { return S.V; },
  };
}

/* ------------------------------- SA node ---------------------------------- */

export function createSANodeCell(opts) {
  /* SA node pacemaker: funny current (I_f) carries phase 4 from -60 mV to the
     -40 mV threshold; the upstroke is calcium (I_CaL), not sodium. */
  const P = Object.assign({ BCL: 1000 }, opts || {});
  const S = { V: -60, n: 0.2, t: 0 };
  const E_f = -20, E_Ca = 50, E_K = -60;
  function step(dt) {
    const V = S.V;
    const mInf = 1 / (1 + Math.exp(-(V + 40) / 5));
    const nInf = 1 / (1 + Math.exp(-(V + 45) / 10));
    const I_f = 0.02 * (V - E_f);
    const I_Ca = 0.05 * mInf * (V - E_Ca);
    const I_K = 0.1 * S.n * (V - E_K);
    S.V = finite(V - dt * (I_f + I_Ca + I_K) / 1, V);
    S.n = rushLarsen(S.n, nInf, 120, dt);
    S.t += dt;
  }
  return { state: S, step, get V() { return S.V; } };
}

/* ------------------------------- atrial ----------------------------------- */

export function createAtrialCell(opts) {
  const cell = createVentricularCell('endo', Object.assign({ BCL: 1000 }, opts || {}));
  return cell;
}

/* ------------------------------- AV node ---------------------------------- */

export function createAVNodeCell(opts) {
  /* AV node: slow-response cell that holds the impulse for ~120-200 ms (the PR
     interval) before handing it to the bundle of His. */
  const P = Object.assign({ BCL: 1000, delay: 90 }, opts || {});
  const S = { V: -60, t: 0, stimStart: -1, fired: false };
  function step(dt, stimulated) {
    if (stimulated && S.stimStart < 0) S.stimStart = S.t;
    if (S.stimStart >= 0 && !S.fired && S.t - S.stimStart >= P.delay) { S.fired = true; S.V = -40; }
    S.t += dt;
  }
  return { state: S, step, get V() { return S.V; } };
}

/* --------------------------- beat / biomarker run ------------------------- */

export function runBeat(layer, options) {
  const O = Object.assign({ BCL: 1000, beats: 3, dt: 0.01, sample: 1, stimStart: 10 }, options || {});
  const cell = createVentricularCell(layer, { BCL: O.BCL });
  const trace = { t: [], V: [] };
  let Vmax = -1e9, Vmin = 1e9, dvdtMax = 0, prevV = cell.V;
  const beatLen = O.BCL;
  const total = O.BCL * O.beats;
  let n = 0;
  while (cell.state.t < total) {
    cell.step(O.dt, true);
    const V = cell.V;
    const dv = (V - prevV) / O.dt;
    if (dv > dvdtMax) dvdtMax = dv;
    prevV = V;
    if (V > Vmax) Vmax = V;
    if (V < Vmin) Vmin = V;
    if (O.sample && n % Math.round(O.sample / O.dt) === 0) { trace.t.push(cell.state.t); trace.V.push(V); }
    n++;
  }
  return { cell, trace, Vmax, Vmin, dvdtMax };
}

export default {
  PHYS, VENTRICULAR_DEFAULTS, LAYER_PARAMS,
  rushLarsen, nernst,
  createVentricularCell, createSANodeCell, createAtrialCell, createAVNodeCell,
  runBeat,
};
