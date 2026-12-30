/* Human Atlas — stochastic pulsatile hormone secretion (educational only).

   Marked point process: Poisson / renewal secretory volley times with
   log-normal burst mass convolved against a bi-exponential elimination kernel,
   separating secretory bursts from baseline tonic secretion.  Units: ng/mL,
   min, pulses/day.
 */
export const HORMONE = {
  pulseRate: 0.5,          // pulses per hour (renewal rate)
  burstMassMedian: 1.0, burstMassCV: 0.4,   // ng/mL equivalent
  baseline: 0.1,           // ng/mL tonic secretion rate
  kFast: 0.5, kSlow: 0.05, // 1/h bi-exponential elimination
  fracFast: 0.6,
  dt: 0.02,                // h
  T: 24,                   // h
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function gauss(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function lognormal(median, cv, rng) {
  const sigma = Math.sqrt(Math.log(1 + cv * cv));
  return Math.exp(Math.log(median) - 0.5 * sigma * sigma + sigma * gauss(rng));
}

export function createHormoneSecretion(opts = {}) {
  const P = Object.assign({}, HORMONE, opts);
  const rng = mulberry32(P.seed);
  let conc = P.baseline, t = 0, nextPulse = 0;
  const pulseTimes = [];
  const trace = new Float32Array(Math.round(P.T / P.dt));

  function step(dt = P.dt) {
    /* tonic baseline + exponential elimination */
    conc += dt * (P.baseline - P.kSlow * conc) - dt * P.kFast * conc * P.fracFast * 0.01;
    /* renewal pulse arrival (Poisson) */
    if (rng() < P.pulseRate * dt) {
      const mass = lognormal(P.burstMassMedian, P.burstMassCV, rng);
      conc += mass * 0.2;
      pulseTimes.push(t);
    }
    conc = Math.max(0, conc);
    if (!Number.isFinite(conc)) conc = P.baseline;
    t += dt;
    return conc;
  }

  function run() {
    const n = trace.length;
    for (let i = 0; i < n; i++) trace[i] = step(P.dt);
    let m = 0;
    for (let i = 0; i < n; i++) m += trace[i];
    return { trace, mean: m / n, pulses: pulseTimes.length, pulseRate: pulseTimes.length / P.T };
  }

  return { P, step, run, get conc() { return conc; }, pulseTimes };
}

export default { HORMONE, mulberry32, gauss, lognormal, createHormoneSecretion };
