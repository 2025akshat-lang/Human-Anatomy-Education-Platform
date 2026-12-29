/* Human Atlas — Jansen–Rit cortical column neural mass model (educational only).

   Units: t in s; postsynaptic potentials y0..y2 in mV; y3..y5 in mV/s.
     dy0/dt = y3
     dy3/dt = A*a*S(y1 - y2) - 2*a*y3 - a^2*y0
     dy1/dt = y4
     dy4/dt = A*a*(p(t) + C2*S(C1*y0)) - 2*a*y4 - a^2*y1
     dy2/dt = y5
     dy5/dt = B*b*(C4*S(C3*y0)) - 2*b*y5 - b^2*y2
   S(v) = 2*e0 / (1 + exp(r*(v0 - v))), clamp on r*(v0 - v) in [-60, 60].
   Output membrane potential proxy: v_pyr = y1 - y2 (mV).
 */

export const JR_DEFAULTS = {
  A: 3.25, B: 22.0, a: 100.0, b: 50.0,
  e0: 2.5, v0: 6.0, r: 0.56,
  C: 135, C1: 135, C2: 0.8 * 135, C3: 0.25 * 135, C4: 0.25 * 135,
  p0: 220.0, pSigma: 22.0,
};

export const JR_PRESETS = {
  alpha: { A: 3.25, B: 22.0 },
  spikeWave: { A: 5.5, B: 22.0 },
  delta: { A: 2.4, B: 22.0 },
};

export function jrSigmoid(v, P) {
  const z = Math.max(-60, Math.min(60, P.r * (P.v0 - v)));
  return (2 * P.e0) / (1 + Math.exp(z));
}

export function createJansenRit(opts = {}) {
  const P = Object.assign({}, JR_DEFAULTS, opts);
  const dt = opts.dt ?? 0.001;
  let seed = (opts.seed ?? 12345) >>> 0;
  const rng = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let s1 = seed;
  const gauss = () => { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  const y = [0, 0, 0, 0, 0, 0];   // y0,y1,y2,y3,y4,y5
  const hist = { t: [], v: [] };
  let t = 0;

  function deriv(yy, p) {
    const S1 = jrSigmoid(yy[1] - yy[2], P);
    const S2 = jrSigmoid(P.C1 * yy[0], P);
    const S3 = jrSigmoid(P.C3 * yy[0], P);
    return [
      yy[3],
      yy[4],
      yy[5],
      P.A * P.a * S1 - 2 * P.a * yy[3] - P.a * P.a * yy[0],
      P.A * P.a * (p + P.C2 * S2) - 2 * P.a * yy[4] - P.a * P.a * yy[1],
      P.B * P.b * (P.C4 * S3) - 2 * P.b * yy[5] - P.b * P.b * yy[2],
    ];
  }

  function step() {
    const p = P.p0 + P.pSigma * gauss();
    const k1 = deriv(y, p);
    const y2 = y.map((v, i) => v + 0.5 * dt * k1[i]);
    const k2 = deriv(y2, p);
    const y3 = y.map((v, i) => v + 0.5 * dt * k2[i]);
    const k3 = deriv(y3, p);
    const y4 = y.map((v, i) => v + dt * k3[i]);
    const k4 = deriv(y4, p);
    for (let i = 0; i < 6; i++) {
      y[i] += dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
      if (!Number.isFinite(y[i])) y[i] = 0;
    }
    t += dt;
    hist.t.push(t); hist.v.push(y[1] - y[2]);
    return y[1] - y[2];
  }

  return { step, y, hist, P, dt, t: () => t, vPyr: () => y[1] - y[2] };
}

/* Dominant spectral peak (Hz) of a signal sampled at fs Hz, using a simple DFT. */
export function dominantFrequency(signal, fs) {
  const n = signal.length;
  let best = 0, bestPow = -1;
  for (let k = 1; k < n / 2; k++) {
    let re = 0, im = 0;
    const w = 2 * Math.PI * k / n;
    for (let i = 0; i < n; i++) { re += signal[i] * Math.cos(w * i); im -= signal[i] * Math.sin(w * i); }
    const pow = re * re + im * im;
    if (pow > bestPow) { bestPow = pow; best = k; }
  }
  return best * fs / n;
}

export default { JR_DEFAULTS, JR_PRESETS, jrSigmoid, createJansenRit, dominantFrequency };
