/* Human Atlas — nonlinear cardiac dynamical system (educational only).

   Coupled SA–AV–His–ventricle phase-amplitude oscillators with unidirectional
   and bidirectional coupling plus an APD restitution curve.
   Units: Hz, ms.
 */
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const NCD = {
  n: 4,                       // SA, AV, His, ventricle
  omega: [1.1, 0.9, 0.95, 0.85],   // intrinsic angular frequencies (rad/s)
  K: [0.15, 0.2, 0.2],        // unidirectional coupling SA->AV->His->vent
  bidirectional: 0.05,        // retrograde coupling strength
  dt: 0.005,
};

export function restitution(BCL) {
  /* APD restitution: APD = a - b * exp(-DI / tau) with DI = BCL - APD */
  const a = 300, b = 200, tau = 60;
  let apd = 200;
  for (let i = 0; i < 30; i++) apd = a - b * Math.exp(-Math.max(0, BCL - apd) / tau);
  return apd;
}

export function createCardiacDynamical(opts = {}) {
  const P = Object.assign({}, NCD, opts);
  const phi = new Float64Array(P.n);
  for (let i = 0; i < P.n; i++) phi[i] = i * 0.1;
  const S = { t: 0, meanPhase: 0, freq: 0, apd: 0 };
  let lastVentPhase = 0, beatTimes = [];

  function step(dt = P.dt) {
    S.t += dt;
    for (let i = 0; i < P.n; i++) {
      let dphi = P.omega[i];
      if (i > 0) dphi += P.K[i - 1] * Math.sin(phi[i - 1] - phi[i]);
      if (i < P.n - 1) dphi += P.bidirectional * Math.sin(phi[i + 1] - phi[i]);
      phi[i] += dt * dphi;
    }
    const mean = phi.reduce((a, b) => a + b, 0) / P.n;
    S.meanPhase = mean;
    /* beat detection on the ventricle oscillator (phase wrap) */
    const vp = ((phi[P.n - 1] % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (vp < lastVentPhase) { beatTimes.push(S.t); if (beatTimes.length > 20) beatTimes.shift(); }
    lastVentPhase = vp;
    const period = beatTimes.length > 1 ? beatTimes[beatTimes.length - 1] - beatTimes[beatTimes.length - 2] : 0;
    S.freq = period > 0 ? 1 / period : 0;
    S.apd = restitution(period * 1000 || 800);
    return { meanPhase: S.meanPhase, frequency: S.freq, apd: S.apd, phaseSA: phi[0], phaseVentricle: phi[3], t: S.t };
  }

  return { P, phi, S, step, restitution };
}

export default { NCD, restitution, mulberry32, createCardiacDynamical };
