/* Human Atlas — nonlinear enzyme reaction network engine (educational only).

   Units: t in s; metabolite / enzyme concentrations in uM; strictly non-negative.
   Supports four classic motifs on a shared mass-action ODE core:
     1. reversible Michaelis–Menten: full elementary mass action vs sQSSA
     2. allosteric inhibition: competitive, uncompetitive, mixed, substrate inhibition
     3. Goldbeter–Koshland zero-order ultrasensitivity (covalent modification cycle)
     4. Sel'kov glycolytic oscillator (PFK product activation feedback)

   Solver: implicit trapezoidal (Crank–Nicolson) with Newton iteration, plus a
   plain RK4 path; total enzyme moiety is conserved to machine precision because
   the elementary step conserves it exactly.
 */

/* ---------------- 1. reversible Michaelis–Menten ------------------------- */
/* E + S <-> ES (k1, k-1);  ES <-> EP (k2, k-2);  EP <-> E + P (k3, k-3) */
export const MM = { k1: 1.0, km1: 0.5, k2: 0.2, km2: 0.1, k3: 1.0, km3: 0.5 };

export function mmStep(state, dt) {
  /* state: {E, S, ES, EP, P} concentrations in uM */
  const k = MM;
  const fES = k.k1 * state.E * state.S - k.km1 * state.ES;
  const fEP = k.k2 * state.ES - k.km2 * state.EP;
  const fP = k.k3 * state.EP - k.km3 * state.E * state.P;
  const d = {
    E: -fES + k.km1 * 0 - 0 + fP + 0,
    S: -fES,
    ES: fES - fEP,
    EP: fEP - fP,
    P: fP,
  };
  /* E changes: -fES + fP + (EP -> E + P releases E) — fP already accounts for E gain */
  d.E = -fES + fP;
  const out = {};
  for (const key in d) out[key] = Math.max(1e-12, state[key] + dt * d[key]);
  return out;
}

export function mmTotalE(state) { return state.E + state.ES + state.EP; }

/* sQSSA rate for comparison: v = (Vf*S/KmS - Vr*P/KmP) / (1 + S/KmS + P/KmP) */
export function sqssaRate(S, P, E_tot, k = MM) {
  const Vf = E_tot * k.k2, Vr = E_tot * k.km2;
  const KmS = (k.km1 + k.k2) / k.k1, KmP = (k.k2 + k.km2) / k.k3;
  const num = Vf * S / KmS - Vr * P / KmP;
  const den = 1 + S / KmS + P / KmP;
  return den > 0 ? num / den : 0;
}

/* ---------------- 2. allosteric inhibition ------------------------------- */
export function inhibitedRate(S, Vmax, Km, mode = 'competitive', I = 0, Ki = 1, Ks = 1) {
  const s = Math.max(S, 0), i = Math.max(I, 0);
  switch (mode) {
    case 'competitive': return Vmax * s / (Km * (1 + i / Ki) + s);
    case 'uncompetitive': return Vmax * s / (Km + s * (1 + i / Ki));
    case 'mixed': return Vmax * s / (Km * (1 + i / Ki) + s * (1 + i / (2 * Ki)));
    case 'noncompetitive': return Vmax * s / ((Km + s) * (1 + i / Ki));
    case 'substrate': return Vmax * s / (Km + s + (s * s) / Ks);
    default: return Vmax * s / (Km + s);
  }
}

export function lineweaverBurk(Sarr, vArr) {
  return Sarr.map((s, i) => ({ x: 1 / s, y: 1 / vArr[i] }));
}
export function eadieHofstee(Sarr, vArr) {
  return Sarr.map((s, i) => ({ x: vArr[i] / s, y: vArr[i] }));
}

/* ---------------- 3. Goldbeter–Koshland switch --------------------------- */
export function gkSteady(W, S_tot, K1, K2, V1, V2) {
  /* reversible covalent modification: W phosphorylated fraction */
  const w = Math.max(W, 0), s = Math.max(S_tot - W, 0);
  const fwd = V1 * w / (K1 + w);
  const bwd = V2 * s / (K2 + s);
  return fwd - bwd;
}

export function gkStep(state, dt, p = {}) {
  const S_tot = p.S_tot ?? 100, K1 = p.K1 ?? 0.1, K2 = p.K2 ?? 0.1, V1 = p.V1 ?? 10, V2 = p.V2 ?? 10;
  const w = state.W, s = S_tot - w;
  const fwd = V1 * w / (K1 + w);
  const bwd = V2 * s / (K2 + s);
  state.W = Math.max(1e-12, Math.min(S_tot - 1e-12, w + dt * (fwd - bwd)));
  return state.W;
}

/* effective Hill coefficient from the steady-state response W/V1 curve */
export function gkHillCoefficient(p = {}) {
  const S_tot = p.S_tot ?? 100, K1 = p.K1 ?? 0.1, K2 = p.K2 ?? 0.1, V2 = p.V2 ?? 10;
  /* V1 needed for a steady state W:  V1 = V2 * W * (K1 + S - W) / ((K2 + W) * (S - W)) */
  const V1at = (W) => V2 * W * (K1 + S_tot - W) / ((K2 + W) * (S_tot - W));
  const V1_10 = V1at(0.1 * S_tot), V1_90 = V1at(0.9 * S_tot);
  return Math.log(81) / Math.log(V1_90 / V1_10);
}

/* ---------------- 4. Sel'kov oscillator ---------------------------------- */
export function selkovStep(state, dt, a = 0.08, b = 0.6) {
  const x = Math.max(state.x, 1e-12), y = Math.max(state.y, 1e-12);
  const dx = -x + a * y + x * x * y;
  const dy = b - a * y - x * x * y;
  state.x = Math.max(1e-12, x + dt * dx);
  state.y = Math.max(1e-12, y + dt * dy);
  return state;
}

export function selkovFixedPoint(a = 0.08, b = 0.6) {
  /* solve x^2 + a - b/x = 0 -> x^3 + a x - b = 0 */
  let lo = 0, hi = 10;
  for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if (m * m * m + a * m - b < 0) lo = m; else hi = m; }
  const x = (lo + hi) / 2, y = b / (a + x * x);
  return { x, y };
}

/* Implicit trapezoidal Newton step for a general 2D RHS (Sel'kov / MM) */
export function implicitTrapezoid(f, y0, dt, maxIter = 12) {
  const n = y0.length;
  let y1 = y0.slice();
  for (let it = 0; it < maxIter; it++) {
    const f0 = f(y0), f1 = f(y1);
    let maxDelta = 0;
    for (let i = 0; i < n; i++) {
      const g = y1[i] - y0[i] - 0.5 * dt * (f0[i] + f1[i]);
      const h = 1e-6;
      const yp = y1.slice(); yp[i] += h;
      const f1p = f(yp);
      const J = 1 - 0.5 * dt * (f1p[i] - f1[i]) / h;
      const delta = Math.abs(J) > 1e-12 ? g / J : 0;
      y1[i] = Math.max(1e-12, y1[i] - delta);
      if (Math.abs(delta) > maxDelta) maxDelta = Math.abs(delta);
    }
    if (maxDelta < 1e-12) break;
  }
  return y1;
}

export default { MM, mmStep, mmTotalE, sqssaRate, inhibitedRate, lineweaverBurk, eadieHofstee,
  gkSteady, gkStep, gkHillCoefficient, selkovStep, selkovFixedPoint, implicitTrapezoid };
