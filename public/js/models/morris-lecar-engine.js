/* Human Atlas — Morris–Lecar neuron engine (educational only).

   Units locked: V mV, t ms, C uF/cm^2, g_* mS/cm^2, I_ext uA/cm^2, phi 1/ms.

     C dV/dt = -g_Ca m_inf(V)(V - V_Ca) - g_K w (V - V_K) - g_L (V - V_L) + I_ext
     dw/dt   = phi * (w_inf(V) - w) * cosh((V - V3) / (2 V4))

     m_inf(V) = 0.5 * (1 + tanh((V - V1) / V2))
     w_inf(V) = 0.5 * (1 + tanh((V - V3) / V4))

   Three canonical Rinzel–Ermentrout excitability presets: Type I (SNIC),
   Type II (subcritical Hopf) and the saddle-homoclinic case.
 */

export const ML_SHARED = {
  C: 20.0, V_Ca: 120.0, V_K: -84.0, V_L: -60.0, g_L: 2.0, V1: -1.2, V2: 18.0,
};

export const ML_PRESETS = {
  type1_snic: { g_Ca: 4.0, g_K: 8.0, V3: 12.0, V4: 17.4, phi: 0.067 },
  type2_hopf: { g_Ca: 4.4, g_K: 8.0, V3: 2.0, V4: 30.0, phi: 0.04 },
  homoclinic: { g_Ca: 4.0, g_K: 8.0, V3: 12.0, V4: 17.4, phi: 0.23 },
};

const safeCosh = (u) => (Math.abs(u) > 40 ? 0.5 * Math.exp(Math.abs(u)) : Math.cosh(u));

export function mlParams(preset) {
  const base = ML_PRESETS[preset] || ML_PRESETS.type1_snic;
  return Object.assign({}, ML_SHARED, base);
}

export const mInf = (V, P) => 0.5 * (1 + Math.tanh((V - P.V1) / P.V2));
export const wInf = (V, P) => 0.5 * (1 + Math.tanh((V - P.V3) / P.V4));

/* V-nullcline: w = (I_ext - g_Ca m_inf (V - V_Ca) - g_L (V - V_L)) / (g_K (V - V_K)) */
export function wNullcline(V, P, Iext) {
  const den = P.g_K * (V - P.V_K);
  if (Math.abs(den) < 1e-9) return NaN;
  return (Iext - P.g_Ca * mInf(V, P) * (V - P.V_Ca) - P.g_L * (V - P.V_L)) / den;
}

/* Fixed points: roots of wNullcline(V) - wInf(V) = 0 over [-90, 80] mV, dense scan
   + bisection to machine precision. */
export function findFixedPoints(P, Iext) {
  const f = (V) => wNullcline(V, P, Iext) - wInf(V, P);
  const roots = [];
  const lo = -90, hi = 80, n = 1700, step = (hi - lo) / n;
  let prevV = lo, prevF = f(lo);
  for (let k = 1; k <= n; k++) {
    const V = lo + k * step, F = f(V);
    if (Number.isFinite(prevF) && Number.isFinite(F) && prevF * F < 0) {
      let a = prevV, b = V, fa = prevF;
      for (let it = 0; it < 200; it++) {
        const m = (a + b) / 2, fm = f(m);
        if (Math.abs(fm) < 1e-14 || b - a < 1e-13) { a = b = m; break; }
        if (fa * fm < 0) b = m; else { a = m; fa = fm; }
      }
      const Vstar = (a + b) / 2;
      if (Math.abs(f(Vstar)) < 1e-9) roots.push({ V: Vstar, w: wInf(Vstar, P) });
    }
    prevV = V; prevF = F;
  }
  return roots;
}

/* Jacobian by central differences (h = 1e-5) and eigenvalue classification. */
export function jacobianAt(V, w, P, Iext) {
  const F = (v, ww) => (-P.g_Ca * mInf(v, P) * (v - P.V_Ca) - P.g_K * ww * (v - P.V_K) - P.g_L * (v - P.V_L) + Iext) / P.C;
  const G = (v, ww) => P.phi * (wInf(v, P) - ww) * safeCosh((v - P.V3) / (2 * P.V4));
  const h = 1e-5;
  const J = [
    [(F(V + h, w) - F(V - h, w)) / (2 * h), (F(V, w + h) - F(V, w - h)) / (2 * h)],
    [(G(V + h, w) - G(V - h, w)) / (2 * h), (G(V, w + h) - G(V, w - h)) / (2 * h)],
  ];
  const tr = J[0][0] + J[1][1];
  const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
  const disc = tr * tr - 4 * det;
  let lambda1, lambda2;
  if (disc >= 0) {
    lambda1 = (tr + Math.sqrt(disc)) / 2; lambda2 = (tr - Math.sqrt(disc)) / 2;
  } else {
    lambda1 = { re: tr / 2, im: Math.sqrt(-disc) / 2 };
    lambda2 = { re: tr / 2, im: -Math.sqrt(-disc) / 2 };
  }
  let cls;
  if (det < 0) cls = 'saddle';
  else if (disc < 0) cls = tr < 0 ? 'stable focus' : (Math.abs(tr) < 1e-9 ? 'center' : 'unstable focus');
  else cls = tr < 0 ? 'stable node' : 'unstable node';
  return { J, tr, det, disc, lambda1, lambda2, classification: cls };
}

/* RK4 integration of one trajectory. */
export function integrateML(P, Iext, opts = {}) {
  const dt = opts.dt ?? 0.05;
  const tEnd = opts.tEnd ?? 2000;
  let V = opts.V0 ?? -60, w = opts.w0 ?? 0.05;
  const spikes = [];
  let lastSpike = -1e9, peak = -1e9, minV = 1e9;
  const steps = Math.round(tEnd / dt);
  const fV = (v, ww) => (-P.g_Ca * mInf(v, P) * (v - P.V_Ca) - P.g_K * ww * (v - P.V_K) - P.g_L * (v - P.V_L) + Iext) / P.C;
  const fW = (v, ww) => P.phi * (wInf(v, P) - ww) * safeCosh((v - P.V3) / (2 * P.V4));
  for (let k = 0; k < steps; k++) {
    const k1v = fV(V, w), k1w = fW(V, w);
    const k2v = fV(V + dt / 2 * k1v, w + dt / 2 * k1w), k2w = fW(V + dt / 2 * k1v, w + dt / 2 * k1w);
    const k3v = fV(V + dt / 2 * k2v, w + dt / 2 * k2w), k3w = fW(V + dt / 2 * k2v, w + dt / 2 * k2w);
    const k4v = fV(V + dt * k3v, w + dt * k3w), k4w = fW(V + dt * k3v, w + dt * k3w);
    V += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v);
    w += dt / 6 * (k1w + 2 * k2w + 2 * k3w + k4w);
    if (!Number.isFinite(V)) V = -60;
    if (!Number.isFinite(w)) w = 0.05;
    if (V > peak) peak = V;
    if (V < minV) minV = V;
    if (V > 20 && k * dt - lastSpike > 2) { lastSpike = k * dt; spikes.push(k * dt); }
  }
  const freq = spikes.length ? spikes.length / (tEnd / 1000) : 0;
  return { V, w, spikes, freq, peak, minV };
}

/* f–I curve: firing frequency (Hz) against I_ext. */
export function fICurve(preset, Iexts, opts = {}) {
  const P = mlParams(preset);
  return Iexts.map((I) => ({ I, freq: integrateML(P, I, Object.assign({ tEnd: 1500 }, opts)).freq }));
}

export default { ML_SHARED, ML_PRESETS, mlParams, mInf, wInf, wNullcline, findFixedPoints,
  jacobianAt, integrateML, fICurve };
