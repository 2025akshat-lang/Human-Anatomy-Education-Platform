/* Human Atlas — quantal (binomial) synaptic release (educational only).

   Binomial vesicle release (N docked sites, probability p_r) with short-term
   depression / facilitation (Tsodyks–Markram resource pool R, utilisation u)
   generating mEPSP and evoked amplitude histograms.  Units: mV, ms.
 */
export const QUANTAL = {
  Nsites: 8, p_r: 0.4,
  q: 0.5,               // mV quantal size
  tauRec: 800,          // ms resource recovery
  U0: 0.3,              // utilisation
  tauFac: 200,          // ms facilitation decay
  rate: 20,             // Hz stimulation
  dt: 0.1,              // ms
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function binomialSample(n, p, rng) {
  let k = 0;
  for (let i = 0; i < n; i++) if (rng() < p) k++;
  return k;
}

export function createQuantalSynapse(opts = {}) {
  const P = Object.assign({}, QUANTAL, opts);
  const rng = mulberry32(P.seed);
  const S = { R: 1, u: P.U0, t: 0 };
  const evoked = [];

  function release(available) {
    const pEff = Math.min(0.95, P.p_r * S.u / P.U0 * S.R);
    return binomialSample(available, pEff, rng);
  }

  function spike() {
    const available = Math.max(0, Math.round(P.Nsites * S.R));
    const k = release(available);
    S.R = Math.max(0, S.R - k / P.Nsites);
    S.u = S.u + P.U0 * (1 - S.u);
    evoked.push(k * P.q);
    return k;
  }

  function run(ms = 4000, dt = P.dt) {
    const period = 1000 / P.rate;
    const steps = Math.round(ms / dt);
    for (let i = 0; i < steps; i++) {
      S.R += dt * (1 - S.R) / P.tauRec;
      S.u += dt * (P.U0 - S.u) / P.tauFac;
      S.t += dt;
      if (Math.abs((S.t % period)) < dt) spike();
    }
    return evoked;
  }

  function histogram(arr) {
    const bins = new Map();
    for (const v of arr) bins.set(v, (bins.get(v) || 0) + 1);
    return bins;
  }

  return { P, S, spike, run, histogram };
}

export default { QUANTAL, binomialSample, createQuantalSynapse };
