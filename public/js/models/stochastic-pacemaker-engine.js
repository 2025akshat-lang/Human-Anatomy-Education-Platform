/* Human Atlas — stochastic SA-node pacemaker (educational only).

   Coupled SA-node membrane + stochastic local Ca2+ release (LCR) clock:
   beat-to-beat cycle-length variability (CLV), funny current If modulation and
   entrainment phase resetting.  Units: mV, ms, Hz.
 */
export const PACEMAKER = {
  V_max: -40, V_min: -65,       // mV
  V_th: -45,                    // mV threshold for the next action potential
  tau_m: 200,                   // ms diastolic depolarisation time constant
  If: 0.6,                      // funny current gain (mV/ms per unit)
  LCR: 0.4,                     // local Ca2+ release amplitude (mV)
  LCRtau: 60,                   // ms LCR decay
  dt: 0.5,                      // ms
  T: 30000,                     // ms
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createPacemaker(opts = {}) {
  const P = Object.assign({}, PACEMAKER, opts);
  const rng = mulberry32(P.seed);
  const S = { V: P.V_min, lcr: 0, t: 0 };
  const beats = [];
  let last = 0;

  function step(dt = P.dt) {
    /* stochastic local Ca2+ release events (Poisson) */
    if (rng() < 0.002 * dt) S.lcr += P.LCR * (0.5 + rng());
    S.lcr *= Math.exp(-dt / P.LCRtau);
    const If = P.If * (1 + 0.3 * Math.sin(2 * Math.PI * 0.1 * S.t / 1000));
    S.V += dt * (If + S.lcr / P.LCRtau * 0.1) * (P.V_max - S.V) / P.tau_m * 0.5;
    S.V += dt * P.If * 0.05;
    if (S.V >= P.V_th) {
      beats.push(S.t - last); last = S.t;
      S.V = P.V_min;
    }
    if (S.V < P.V_min) S.V = P.V_min;
    S.t += dt;
    return S.V;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) step();
    let m = 0;
    for (const b of beats) m += b;
    m /= Math.max(beats.length, 1);
    let va = 0;
    for (const b of beats) va += (b - m) ** 2;
    return { beats: beats.length, meanCL: m, CLV: m > 0 ? Math.sqrt(va / beats.length) / m : 0 };
  }

  return { P, S, step, run, beats };
}

export default { PACEMAKER, mulberry32, createPacemaker };
