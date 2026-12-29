/* Human Atlas — hypothalamic–pituitary–adrenal (HPA) axis model (educational only).

   Units: t in min; c = CRH, a = ACTH, o = free cortisol, r = GR dimer pool (nM).
   Walker–Lightman–Terry delay-differential system:
     dc/dt = k_crh * Drive(t) / (1 + (o(t - tau1)/K1)^n1) - w_c c
     da/dt = k_acth * c / (1 + (r(t - tau2)/K2)^n2) - w_a a
     do/dt = k_cort * a(t - tau_adrenal) - w_o o
     dr/dt = k_r (o r)^2 / (K_r^2 + (o r)^2) + k_r0 - w_r r
   Delays live in preallocated circular buffers; RK4 at dt = 0.1 min.
 */

export const HPA = {
  k_crh: 0.15, w_c: 0.10, K1: 0.6, n1: 2.0, tau1: 7.0,
  k_acth: 0.20, w_a: 0.10, K2: 0.8, n2: 2.0, tau2: 9.0,
  k_cort: 0.25, w_o: 0.10, tau_adrenal: 7.0,
  k_r: 0.6, K_r: 1.0, k_r0: 0.05, w_r: 0.10,
  dt: 0.1,
};

export function createHPA(opts = {}) {
  const P = Object.assign({}, HPA, opts);
  const dt = P.dt;
  const maxTau = Math.max(P.tau1, P.tau2, P.tau_adrenal);
  const ringSteps = Math.ceil(maxTau / dt) + 2;
  const ring = new Float32Array(ringSteps * 3);   // [o, r, a] history
  let pos = 0, t = 0;

  const S = { c: 0.5, a: 0.5, o: 0.5, r: 0.2 };
  const hist = { t: [], c: [], a: [], o: [], r: [] };

  const get = (col, tau) => {
    const steps = Math.max(1, Math.min(ringSteps - 1, Math.round(tau / dt)));
    const idx = ((pos - steps) % ringSteps + ringSteps) % ringSteps;
    return ring[idx * 3 + col];
  };

  /* circadian SCN envelope (24 h = 1440 min), peak around 08:00 */
  const circadian = (tt) => 0.5 + 0.5 * Math.cos(2 * Math.PI * (tt - 480) / 1440);

  function deriv(s, drive) {
    const oDel = get(0, P.tau1);
    const rDel = get(1, P.tau2);
    const aDel = get(2, P.tau_adrenal);
    const dc = P.k_crh * drive / (1 + Math.pow(Math.max(oDel, 0) / P.K1, P.n1)) - P.w_c * s.c;
    const da = P.k_acth * s.c / (1 + Math.pow(Math.max(rDel, 0) / P.K2, P.n2)) - P.w_a * s.a;
    const d_o = P.k_cort * aDel - P.w_o * s.o;
    const or = Math.max(s.o * s.r, 0);
    const dr = P.k_r * (or * or) / (P.K_r * P.K_r + or * or) + P.k_r0 - P.w_r * s.r;
    return { c: dc, a: da, o: d_o, r: dr };
  }

  function step(driveOverride) {
    const drive = driveOverride !== undefined ? driveOverride : (opts.constantDrive ?? 1.0) * (opts.circadian ? circadian(t) : 1.0);
    const s = S;
    const k1 = deriv(s, drive);
    const s2 = { c: s.c + dt / 2 * k1.c, a: s.a + dt / 2 * k1.a, o: s.o + dt / 2 * k1.o, r: s.r + dt / 2 * k1.r };
    const k2 = deriv(s2, drive);
    const s3 = { c: s.c + dt / 2 * k2.c, a: s.a + dt / 2 * k2.a, o: s.o + dt / 2 * k2.o, r: s.r + dt / 2 * k2.r };
    const k3 = deriv(s3, drive);
    const s4 = { c: s.c + dt * k3.c, a: s.a + dt * k3.a, o: s.o + dt * k3.o, r: s.r + dt * k3.r };
    const k4 = deriv(s4, drive);
    for (const key of ['c', 'a', 'o', 'r']) {
      let v = s[key] + dt / 6 * (k1[key] + 2 * k2[key] + 2 * k3[key] + k4[key]);
      if (!Number.isFinite(v)) v = s[key];
      s[key] = Math.max(1e-12, v);
    }
    ring[pos * 3 + 0] = s.o;
    ring[pos * 3 + 1] = s.r;
    ring[pos * 3 + 2] = s.a;
    pos = (pos + 1) % ringSteps;
    t += dt;
    hist.t.push(t); hist.c.push(s.c); hist.a.push(s.a); hist.o.push(s.o); hist.r.push(s.r);
    return s;
  }

  /* peak-to-peak period of the cortisol signal (min), from the last 24 h */
  function pulsePeriod() {
    const o = hist.o, tt = hist.t;
    if (o.length < 100) return NaN;
    const peaks = [];
    for (let i = 1; i < o.length - 1; i++) if (o[i] > o[i - 1] && o[i] >= o[i + 1]) peaks.push(tt[i]);
    if (peaks.length < 3) return NaN;
    const gaps = [];
    for (let i = 1; i < peaks.length; i++) gaps.push(peaks[i] - peaks[i - 1]);
    return gaps.reduce((a, b) => a + b, 0) / gaps.length;
  }

  return { S, step, hist, pulsePeriod, t: () => t, P };
}

export default { HPA, createHPA };
