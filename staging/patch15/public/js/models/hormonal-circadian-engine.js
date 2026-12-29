/* Human Atlas — hormonal circadian oscillation model (educational only).

   Time in hours (wrapped mod 24 h for phase plots).
     SCN master pacemaker: entrained phase oscillator (intrinsic period 24.18 h)
     Melatonin: SCN-gated pineal synthesis, sharply suppressed by light > 100 lux
     HPA axis: CRH -> ACTH -> Cortisol with delayed glucocorticoid feedback
   Presets: regular 16:8 light–dark, jet-lag phase shift, night-shift light,
   late-night bright screen.
 */

export const CIR = {
  tau0: 24.18,           // h, intrinsic SCN period
  K_light: 0.6,          // photic entrainment strength
  theta_light: 0.5,      // phase at which light acts (midday)
  melMax: 60,            // pg/mL peak
  melPeakPhase: 0.05,    // biological night
  melSigma: 0.09,
  lightSuppress: 100,    // lux above which melatonin is suppressed
  k_crh: 0.6, k_d1: 0.8, K_i: 1.0, n_H: 2,
  k_acth: 0.5, k_d2: 0.6, K_i2: 1.0, m_H: 2,
  k_cort: 0.8, k_d3: 0.5,
  tau_fb: 0.5,           // h, glucocorticoid feedback delay (30 min)
  tau_adr: 0.25,         // h, adrenal synthesis lag
  dt: 0.01,              // h (36 s)
  CRH0: 1, ACTH0: 1, Cort0: 1,
};

export function createCircadian(opts = {}) {
  const P = Object.assign({}, CIR, opts);
  const dt = opts.dt ?? P.dt;
  const ringSteps = Math.ceil(Math.max(P.tau_fb, P.tau_adr) / dt) + 2;
  const ringC = new Float32Array(ringSteps);     // cortisol history
  const ringA = new Float32Array(ringSteps);     // ACTH history
  let pos = 0;

  const S = { theta: 0.25, CRH: P.CRH0, ACTH: P.ACTH0, Cort: P.Cort0, Mel: 0, light: 0, t: 0 };
  for (let k = 0; k < ringSteps; k++) { ringC[k] = P.Cort0; ringA[k] = P.ACTH0; }
  const hist = { t: [], theta: [], Cort: [], Mel: [], light: [], CRH: [], ACTH: [] };

  /* light schedule: preset -> lux as a function of clock hour */
  const schedule = opts.schedule || 'regular';
  function lightAt(tHour) {
    const h = ((tHour % 24) + 24) % 24;
    if (schedule === 'nightshift') return (h >= 19 || h < 7) ? 300 : 5;      // inverted
    if (schedule === 'jetshift') return (h >= 6 && h < 22) ? 300 : 5;        // shifted 6 h
    if (schedule === 'latenight') return (h >= 6 && h < 22) ? 300 : (h >= 22 && h < 24 ? 600 : 5);
    return (h >= 6 && h < 22) ? 300 : 5;                                    // regular 16:8
  }

  function step(o = {}) {
    const L = o.light !== undefined ? o.light : lightAt(S.t);
    S.light = L;

    /* SCN phase: intrinsic period + photic entrainment */
    const omega = 1 / P.tau0;              // cycles per hour
    const Ln = Math.min(1, L / 300);
    const dTheta = omega - (P.K_light / 24) * Ln * Math.sin(2 * Math.PI * (S.theta - P.theta_light));
    S.theta = ((S.theta + dt * dTheta) % 1 + 1) % 1;

    /* melatonin: Gaussian in phase, suppressed by bright light */
    const dph = Math.min(Math.abs(S.theta - P.melPeakPhase), 1 - Math.abs(S.theta - P.melPeakPhase));
    const night = Math.exp(-(dph * dph) / (2 * P.melSigma * P.melSigma));
    const suppress = 1 / (1 + Math.pow(L / P.lightSuppress, 4));
    S.Mel = P.melMax * night * suppress;

    /* HPA axis with delayed cortisol feedback */
    const stepsFb = Math.max(1, Math.round(P.tau_fb / dt));
    const stepsAdr = Math.max(1, Math.round(P.tau_adr / dt));
    const CortDel = ringC[((pos - stepsFb) % ringSteps + ringSteps) % ringSteps];
    const ACTHDel = ringA[((pos - stepsAdr) % ringSteps + ringSteps) % ringSteps];
    /* circadian drive: CRH peaks in the early morning (phase ~0.25) */
    const drive = 0.5 + 0.5 * Math.cos(2 * Math.PI * (S.theta - 0.20));   // cortisol drive peaks in the morning
    const dCRH = P.k_crh * (0.4 + 0.9 * drive) / (1 + Math.pow(Math.max(CortDel, 0) / P.K_i, P.n_H)) - P.k_d1 * S.CRH;
    const dACTH = P.k_acth * S.CRH / (1 + Math.pow(Math.max(CortDel, 0) / P.K_i2, P.m_H)) - P.k_d2 * S.ACTH;
    const dCort = P.k_cort * ACTHDel - P.k_d3 * S.Cort;

    S.CRH = Math.max(1e-6, S.CRH + dt * dCRH);
    S.ACTH = Math.max(1e-6, S.ACTH + dt * dACTH);
    S.Cort = Math.max(1e-6, S.Cort + dt * dCort);
    ringC[pos] = S.Cort; ringA[pos] = S.ACTH;
    pos = (pos + 1) % ringSteps;

    for (const k of ['CRH', 'ACTH', 'Cort', 'Mel', 'theta']) if (!Number.isFinite(S[k])) S[k] = 1;
    S.t += dt;
    hist.t.push(S.t); hist.theta.push(S.theta); hist.Cort.push(S.Cort); hist.Mel.push(S.Mel);
    hist.light.push(L); hist.CRH.push(S.CRH); hist.ACTH.push(S.ACTH);
    return S;
  }

  /* dominant period (h) of the cortisol trace over the last `hours` */
  function cortisolPeriod(hours = 72) {
    const tt = hist.t, c = hist.Cort;
    const t0 = tt[tt.length - 1] - hours;
    const peaks = [];
    for (let i = 1; i < c.length - 1; i++) {
      if (tt[i] < t0) continue;
      if (c[i] > c[i - 1] && c[i] >= c[i + 1]) peaks.push(tt[i]);
    }
    if (peaks.length < 2) return NaN;
    const gaps = [];
    for (let i = 1; i < peaks.length; i++) gaps.push(peaks[i] - peaks[i - 1]);
    gaps.sort((a, b) => a - b);
    return gaps[Math.floor(gaps.length / 2)];
  }

  return { S, step, hist, cortisolPeriod, lightAt, P, dt, t: () => S.t };
}

export default { CIR, createCircadian };
