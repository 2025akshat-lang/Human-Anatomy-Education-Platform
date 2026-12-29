/* Human Atlas — Hodgkin–Huxley neuronal network engine (educational only).

   Units are locked across this module:
     V  mV        t  ms        C_m  uF/cm^2
     g_*  mS/cm^2             I_*  uA/cm^2
     temperature T  degrees C (Q10 = 3.0, reference 6.3 C)

   Single-compartment membrane for neuron i in [0, N-1]:
     C_m dV_i/dt = -g_Na m_i^3 h_i (V_i - E_Na) - g_K n_i^4 (V_i - E_K)
                   - g_L (V_i - E_L) + I_ext,i + I_syn,i + I_noise,i

   Synaptic current is outward-positive:  I_syn,i = sum_j w_ij g_syn,j s_j(t - d_ij) (V_i - E_syn,j)
   (w > 0; E_syn = 0 mV for AMPA-like excitation, -80 mV for GABA_A-like inhibition).
 */

export const HH_CONST = {
  C_m: 1.0,        // uF/cm^2
  g_Na: 120.0,     // mS/cm^2
  g_K: 36.0,       // mS/cm^2
  g_L: 0.3,        // mS/cm^2
  E_Na: 50.0,      // mV
  E_K: -77.0,      // mV
  E_L: -54.387,    // mV
  T_ref: 6.3,      // degrees C (reference for the rate functions)
  Q10: 3.0,
  V_rest: -65.0,   // mV
  V_spike: -20.0,  // mV threshold for the spike detector
  refractory: 2.0, // ms
};

/* ---------------------------- gating rate functions ----------------------- */

/* alpha_m has a removable 0/0 singularity at V = -40 mV: use the L'Hopital series
   alpha_m = 0.1*(V+40)/(1-exp(-(V+40)/10)) -> 1 + 0.05u + u^2/1200 for |u| < 1e-4. */
export function alphaM(V) {
  const u = V + 40;
  if (Math.abs(u) < 1e-4) return 1.0 + 0.05 * u + (u * u) / 1200;
  return 0.1 * u / (1 - Math.exp(-u / 10));
}
export function betaM(V) { return 4.0 * Math.exp(-(V + 65) / 18); }
export function alphaH(V) { return 0.07 * Math.exp(-(V + 65) / 20); }
export function betaH(V) { return 1.0 / (1.0 + Math.exp(-(V + 35) / 10)); }

/* alpha_n has a removable 0/0 singularity at V = -55 mV:
   0.01*(V+55)/(1-exp(-(V+55)/10)) -> 0.1 + 0.005u + u^2/12000 for |u| < 1e-4. */
export function alphaN(V) {
  const u = V + 55;
  if (Math.abs(u) < 1e-4) return 0.1 + 0.005 * u + (u * u) / 12000;
  return 0.01 * u / (1 - Math.exp(-u / 10));
}
export function betaN(V) { return 0.125 * Math.exp(-(V + 65) / 80); }

export const phiQ10 = (T) => Math.pow(HH_CONST.Q10, (T - HH_CONST.T_ref) / 10);

export function gateInfTau(V, T) {
  const phi = phiQ10(T);
  const am = alphaM(V), bm = betaM(V), ah = alphaH(V), bh = betaH(V), an = alphaN(V), bn = betaN(V);
  return {
    mInf: am / (am + bm), tauM: 1 / (phi * (am + bm)),
    hInf: ah / (ah + bh), tauH: 1 / (phi * (ah + bh)),
    nInf: an / (an + bn), tauN: 1 / (phi * (an + bn)),
  };
}

/* ----------------------------- seeded PRNG -------------------------------- */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------ the network ------------------------------- */

export const SYNAPSE = {
  exc: { E_syn: 0.0, alpha_s: 1.1, beta_s: 0.19 },   // AMPA-like
  inh: { E_syn: -80.0, alpha_s: 5.0, beta_s: 0.18 }, // GABA_A-like
  T_max: 1.0, V_p: 2.0, K_p: 5.0,                    // transmitter release
};

export function release(Vpre) {
  return SYNAPSE.T_max / (1 + Math.exp(-(Vpre - SYNAPSE.V_p) / SYNAPSE.K_p));
}

/* Topologies: each returns { edges: [{i, j, w, type, delay}], n } */
export function buildTopology(kind, N, opts = {}) {
  const rng = opts.rng || mulberry32(opts.seed ?? 12345);
  const edges = [];
  const add = (i, j, w, type, delay) => edges.push({ i, j, w, type, delay });

  if (kind === 'chain') {
    for (let i = 1; i < N; i++) add(i, i - 1, opts.w ?? 0.6, 'exc', 1.0);
    return edges;
  }
  if (kind === 'all-to-all') {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j) {
      add(i, j, (opts.w ?? 0.25) / Math.sqrt(N), rng() < 0.2 ? 'inh' : 'exc', 0.5 + 4.5 * rng());
    }
    return edges;
  }
  if (kind === 'small-world') {
    const k = opts.k ?? 4;
    for (let i = 0; i < N; i++) for (let d = 1; d <= k; d++) {
      let j = (i + d) % N;
      if (rng() < (opts.rewire ?? 0.1)) j = Math.floor(rng() * N);
      if (j === i) continue;
      add(i, j, (opts.w ?? 0.3), rng() < 0.2 ? 'inh' : 'exc', 0.5 + 4.5 * rng());
    }
    return edges;
  }
  /* default: E/I balanced random 80:20 */
  const p = opts.p ?? 0.1;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (i === j) continue;
    if (rng() < p) add(i, j, (opts.w ?? 0.4) / Math.sqrt(N), rng() < 0.2 ? 'inh' : 'exc', 0.5 + 4.5 * rng());
  }
  return edges;
}

export function createHHNetwork(options = {}) {
  const N = options.N ?? 20;
  const dt = options.dt ?? 0.02;
  const T = options.T ?? 6.3;
  const seed = options.seed ?? 12345;
  const rng = mulberry32(seed);
  const phi = phiQ10(T);

  const V = new Float32Array(N), m = new Float32Array(N), h = new Float32Array(N), n = new Float32Array(N);
  const s = new Float32Array(N), sType = new Uint8Array(N); // 0 exc, 1 inh
  const noise = new Float32Array(N);
  const Iext = new Float32Array(N);
  const lastSpike = new Float32Array(N).fill(-1e9);
  const spikes = []; // {i, t}

  /* conductance of one synapse per neuron (excitatory and inhibitory share s) */
  const gSyn = options.gSyn ?? 0.5;
  const edges = buildTopology(options.topology || 'random-ei', N, { rng, ...(options.topologyOptions || {}) });

  /* delay ring buffer: maxDelay ms -> steps */
  const maxDelay = options.maxDelay ?? 5.0;
  const ringSteps = Math.ceil(maxDelay / dt) + 2;
  const ring = new Float32Array(ringSteps * N); // s history
  let ringPos = 0;
  let t = 0;

  const sigma = options.sigma ?? 0.0, tauNoise = options.tauNoise ?? 5.0;

  /* initial state at rest */
  const g0 = gateInfTau(HH_CONST.V_rest, T);
  for (let i = 0; i < N; i++) { V[i] = HH_CONST.V_rest; m[i] = g0.mInf; h[i] = g0.hInf; n[i] = g0.nInf; }

  function step() {
    /* 1. read delayed synaptic drive */
    const Isyn = new Float32Array(N);
    for (const e of edges) {
      const steps = Math.max(1, Math.round(e.delay / dt));
      const idx = (ringPos - steps + ringSteps) % ringSteps;
      const sDelayed = ring[idx * N + e.j];
      const syn = e.type === 'inh' ? SYNAPSE.inh : SYNAPSE.exc;
      Isyn[e.i] += e.w * gSyn * sDelayed * (V[e.i] - syn.E_syn);
    }

    /* 2. update each neuron */
    for (let i = 0; i < N; i++) {
      const g = gateInfTau(V[i], T);
      const gNa = HH_CONST.g_Na * m[i] * m[i] * m[i] * h[i];
      const gK = HH_CONST.g_K * n[i] * n[i] * n[i] * n[i];
      const gL = HH_CONST.g_L;

      /* OU noise */
      if (sigma > 0) {
        noise[i] += (-noise[i] / tauNoise) * dt + sigma * Math.sqrt(2 * dt / tauNoise) * (rng() * 2 - 1);
      }

      /* semi-implicit V: conductances implicit */
      const gTot = gNa + gK + gL;
      const Iinj = Iext[i] + Isyn[i] + noise[i];
      const num = V[i] + dt * (gNa * HH_CONST.E_Na + gK * HH_CONST.E_K + gL * HH_CONST.E_L + Iinj);
      V[i] = num / (1 + dt * gTot);
      if (!Number.isFinite(V[i])) V[i] = HH_CONST.V_rest;

      /* Rush–Larsen gates */
      m[i] = g.mInf - (g.mInf - m[i]) * Math.exp(-dt / Math.max(g.tauM, 1e-6));
      h[i] = g.hInf - (g.hInf - h[i]) * Math.exp(-dt / Math.max(g.tauH, 1e-6));
      n[i] = g.nInf - (g.nInf - n[i]) * Math.exp(-dt / Math.max(g.tauN, 1e-6));

      /* transmitter release gate */
      const syn = sType[i] ? SYNAPSE.inh : SYNAPSE.exc;
      const Tpre = release(V[i]);
      s[i] += dt * (syn.alpha_s * Tpre * (1 - s[i]) - syn.beta_s * s[i]);
      if (s[i] < 0) s[i] = 0; if (s[i] > 1) s[i] = 1;

      /* spike detector */
      if (V[i] >= HH_CONST.V_spike && t - lastSpike[i] >= HH_CONST.refractory) {
        lastSpike[i] = t;
        spikes.push({ i, t });
      }
    }

    /* 3. store s into ring */
    for (let i = 0; i < N; i++) ring[ringPos * N + i] = s[i];
    ringPos = (ringPos + 1) % ringSteps;
    t += dt;
  }

  return {
    N, dt, t: () => t, V, m, h, n, s, Iext, spikes, edges,
    step,
    setStimulus(i, I) { Iext[i] = I; },
    setStimulusAll(I) { for (let i = 0; i < N; i++) Iext[i] = I; },
    setNeuronType(i, type) { sType[i] = type === 'inh' ? 1 : 0; },
    lastSpikeTime(i) { return lastSpike[i]; },
    firingRate(windowMs = 1000) {
      let c = 0; const t0 = t - windowMs;
      for (const sp of spikes) if (sp.t >= t0) c++;
      return (c / N) / (windowMs / 1000);
    },
    cvISI() {
      const per = new Map();
      for (const sp of spikes) { if (!per.has(sp.i)) per.set(sp.i, []); per.get(sp.i).push(sp.t); }
      const cvs = [];
      per.forEach((arr) => {
        if (arr.length < 3) return;
        const isis = []; for (let k = 1; k < arr.length; k++) isis.push(arr[k] - arr[k - 1]);
        const mean = isis.reduce((a, b) => a + b, 0) / isis.length;
        const sd = Math.sqrt(isis.reduce((a, b) => a + (b - mean) ** 2, 0) / isis.length);
        if (mean > 0) cvs.push(sd / mean);
      });
      return cvs.length ? cvs.reduce((a, b) => a + b, 0) / cvs.length : NaN;
    },
  };
}

export default { HH_CONST, alphaM, betaM, alphaH, betaH, alphaN, betaN, phiQ10, gateInfTau,
  mulberry32, SYNAPSE, release, buildTopology, createHHNetwork };
