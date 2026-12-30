/* Human Atlas — oxygen–haemoglobin binding dynamics (educational only).

   Units: P_O2, P_CO2 in mmHg; T in °C; 2,3-BPG in mM; pH dimensionless;
   S_O2 fractional saturation in [0, 1].

   Three side-by-side models:
     1. MWC allosteric two-state model (T tense, R relaxed, n = 4 sites)
     2. Adair 4-step sequential binding ODE network
     3. Dash–Bassingthwaighte-style empirical physiological ODC
 */

export const HB = {
  Hb: 15.0,           // g/dL
  K_R: 10.0,          // mmHg, R-state O2 affinity (1/alpha scale)
  c: 0.01,            // K_R / K_T (T state has 100x lower affinity)
  P50: 26.8,          // mmHg baseline
  nH: 2.8,
};

/* ---------------- 1. MWC allosteric model -------------------------------- */
export function mwcY(P, L) {
  const alpha = Math.max(P, 1e-12) / HB.K_R;
  const c = HB.c;
  const num = L * c * alpha * Math.pow(1 + c * alpha, 3) + alpha * Math.pow(1 + alpha, 3);
  const den = L * Math.pow(1 + c * alpha, 4) + Math.pow(1 + alpha, 4);
  return den > 0 ? num / den : 0;
}

/* Allosteric constant L from heterotropic effectors: Bohr (pH), CO2, 2,3-BPG, T. */
export function allostericL(pH = 7.40, PCO2 = 40, BPG = 4.65, T = 37) {
  const L0 = 79.0;                                    // baseline T-state preference (P50 26.8 mmHg at pH 7.4)
  const bohr = Math.pow(10, -0.35 * (pH - 7.40));     // lower pH -> larger L
  const co2 = Math.exp(0.004 * (PCO2 - 40));
  const bpg = Math.exp(0.12 * (BPG - 4.65));
  const temp = Math.exp(0.05 * (T - 37));
  const L = L0 * bohr * co2 * bpg * temp;
  return Number.isFinite(L) ? Math.max(1e-6, L) : L0;
}

/* Solve for P where Y(P) = 0.5 (P50) by bisection. */
export function p50(L) {
  let lo = 1, hi = 200;
  for (let k = 0; k < 80; k++) {
    const m = (lo + hi) / 2;
    if (mwcY(m, L) < 0.5) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

/* Hill coefficient n_H = d log(Y/(1-Y)) / d log P at a given P. */
export function hillCoefficient(P, L) {
  const h = P * 1e-4;
  const y1 = mwcY(P + h, L), y0 = mwcY(Math.max(P - h, 1e-9), L);
  const f1 = Math.log(y1 / (1 - y1)), f0 = Math.log(y0 / (1 - y0));
  return (f1 - f0) / (Math.log(P + h) - Math.log(P - h));
}

export function peakHill(L) {
  let best = 0, bestP = 1;
  for (let P = 2; P < 120; P += 0.5) {
    const n = hillCoefficient(P, L);
    if (n > best) { best = n; bestP = P; }
  }
  return { nH: best, P: bestP };
}

/* ---------------- 2. Adair 4-step sequential ODE -------------------------- */
/* Hb + O2 <-> HbO2 ... Hb(O2)3 + O2 <-> Hb(O2)4 ; k+ progressive affinity */
export const ADAIR = {
  kPlus: [0.02, 0.04, 0.08, 0.16],   // 1/(mmHg·ms) (affinity increases)
  kMinus: [10, 10, 10, 10],          // 1/ms
};

export function adairStep(y, PO2, dt, k = ADAIR) {
  /* y = [Hb, HbO2, HbO2_2, HbO2_3, HbO2_4] fractions */
  const r = new Array(5).fill(0);
  const P = Math.max(PO2, 1e-9);
  for (let i = 0; i < 4; i++) {
    const fwd = k.kPlus[i] * P * y[i];
    const bwd = k.kMinus[i] * y[i + 1];
    r[i] += -fwd + bwd;
    r[i + 1] += fwd - bwd;
  }
  const out = y.slice();
  for (let i = 0; i < 5; i++) { out[i] = Math.max(1e-12, y[i] + dt * r[i]); }
  const s = out.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 5; i++) out[i] /= s;
  return out;
}

export function adairSaturation(PO2, steps = 2000, dt = 0.01) {
  let y = [1, 0, 0, 0, 0];
  for (let k = 0; k < steps; k++) y = adairStep(y, PO2, dt);
  return y[4] + 0.75 * y[3] + 0.5 * y[2] + 0.25 * y[1];
}

/* ---------------- 3. empirical physiological ODC -------------------------- */
/* Severinghaus (1979) / Dash–Bassingthwaighte style rapid ODC: S = 1/(23400/(P^3+150P) + 1) */
export function empiricalSaturation(P) {
  const p = Math.max(P, 1e-9);
  return 1 / (23400 / (p * p * p + 150 * p) + 1);
}

/* Fetal Hb (HbF) has lower 2,3-BPG affinity -> left-shifted curve: higher O2 affinity */
export function fetalL(L) { return L / 4; }

/* CO binding: competitive with O2 (effective O2 pressure reduced by CO) */
export function coShiftedP(PO2, PCO, M = 250) {
  return PO2 / (1 + M * PCO / 100);
}

export default { HB, mwcY, allostericL, p50, hillCoefficient, peakHill, ADAIR, adairStep, adairSaturation,
  empiricalSaturation, fetalL, coShiftedP };
