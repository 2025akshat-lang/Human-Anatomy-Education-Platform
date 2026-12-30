/* Human Atlas — stochastic platelet activation (educational only).

   Poisson / hazard-rate surface encounter and shear-threshold activation
   Markov chain: resting -> tethered -> shape-changed -> integrin-activated ->
   aggregated; records lag-time distributions across shear rates.  Units: s,
   Pa (shear stress), 1/s.
 */
export const PLATELET = {
  N: 200,                 // platelets tracked
  shear: 500,             // 1/s shear rate
  kEncounter: 0.002,      // 1/s baseline encounter rate
  shearThreshold: 300,    // 1/s shear above which mechano-activation starts
  kShape: 0.05,           // 1/s shape change
  kIntegrin: 0.02,        // 1/s integrin activation
  kAggregate: 0.01,       // 1/s aggregation
  dt: 0.1,                // s
  T: 300,                 // s
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const STATES = ['resting', 'tethered', 'shapeChanged', 'integrin', 'aggregated'];

export function createPlateletActivation(opts = {}) {
  const P = Object.assign({}, PLATELET, opts);
  const rng = mulberry32(P.seed);
  const state = new Uint8Array(P.N);            // 0..4
  const lag = new Float32Array(P.N).fill(-1);
  let t = 0;
  const shearFactor = Math.max(0, (P.shear - P.shearThreshold) / P.shearThreshold);

  function step(dt = P.dt) {
    for (let i = 0; i < P.N; i++) {
      if (state[i] >= 4) continue;
      let rate = 0;
      switch (state[i]) {
        case 0: rate = P.kEncounter * (1 + shearFactor * 5); break;
        case 1: rate = P.kShape * (1 + shearFactor * 2); break;
        case 2: rate = P.kIntegrin; break;
        case 3: rate = P.kAggregate; break;
      }
      if (rng() < rate * dt) {
        state[i]++;
        if (state[i] === 4 && lag[i] < 0) lag[i] = t;
      }
    }
    t += dt;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) step();
    const lags = [];
    for (let i = 0; i < P.N; i++) if (lag[i] >= 0) lags.push(lag[i]);
    let m = 0;
    for (const v of lags) m += v;
    m /= Math.max(lags.length, 1);
    const counts = [0, 0, 0, 0, 0];
    for (let i = 0; i < P.N; i++) counts[state[i]]++;
    return { lags, meanLag: m, counts, aggregatedFraction: counts[4] / P.N };
  }

  return { P, state, step, run };
}

export default { PLATELET, STATES, mulberry32, createPlateletActivation };
