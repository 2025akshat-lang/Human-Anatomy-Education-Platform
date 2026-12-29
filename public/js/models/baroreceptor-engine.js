/* Human Atlas — baroreceptor feedback control (educational only).

   Closed-loop delay-differential autonomic reflex driving the blood pressure
   model in blood-pressure-engine.js.
     f_br(P_eff) = f_min + (f_max - f_min) / (1 + exp(-(P_eff - P_set) / k_br))
     tau_z dP_eff/dt = P_art - P_eff + tau_p dP_art/dt
   Vagal (fast, delay ~0.3 s) and sympathetic (slow, delay ~2 s, tau ~10 s)
   efferent limbs act on HR, R_tpr, E_max and venous unstressed volume.
 */

import { createBloodPressure, BP } from './blood-pressure-engine.js';

export const BARO = {
  P_set: 95, k_br: 10, f_min: 0.2, f_max: 1.0,
  tau_z: 1.5, tau_p: 1.0,
  delay_v: 0.3, tau_v: 0.8, delay_s: 2.0, tau_s: 10.0,
  HR0: 75, R_tpr0: 1.2, E_max0: 4.5, V_u0: 4400,
  k_HR_v: 0.35, k_HR_s: 0.25,
  k_R_s: 0.45, k_E_s: 0.35, k_Vu_s: 0.12,
};

export function createBaroreflex(opts = {}) {
  const P = Object.assign({}, BARO, opts);
  const bpOpts = Object.assign({}, BP, opts.bp || {});
  const bp = createBloodPressure(bpOpts);
  const dt = bp.dt;
  const ringSteps = Math.ceil(Math.max(P.delay_v, P.delay_s) / dt) + 2;
  const ring = new Float32Array(ringSteps);   // baroreceptor firing history
  let pos = 0;

  const S = { P_eff: 95, f_br: 0.5, sym: 0.5, vag: 0.5, HR: P.HR0, R_tpr: P.R_tpr0, E_max: P.E_max0, V_u: P.V_u0, t: 0 };
  const hist = { t: [], MAP: [], HR: [], R_tpr: [], f_br: [], sym: [], vag: [] };
  let prevP = bp.S.P_art;

  function step() {
    const P_art = bp.S.P_art;
    const dP = (P_art - prevP) / dt;
    prevP = P_art;

    /* dynamic rate sensitivity of the mechanoreceptor */
    S.P_eff += dt * ((P_art - S.P_eff + P.tau_p * dP) / P.tau_z);
    S.P_eff = Math.max(20, Math.min(220, S.P_eff));
    S.f_br = P.f_min + (P.f_max - P.f_min) / (1 + Math.exp(-(S.P_eff - P.P_set) / P.k_br));

    /* delayed efferent limbs */
    const stepsV = Math.max(1, Math.round(P.delay_v / dt));
    const stepsS = Math.max(1, Math.round(P.delay_s / dt));
    const fVag = ring[((pos - stepsV) % ringSteps + ringSteps) % ringSteps];
    const fSym = ring[((pos - stepsS) % ringSteps + ringSteps) % ringSteps];
    ring[pos] = S.f_br;
    pos = (pos + 1) % ringSteps;

    /* vagal outflow follows baroreceptor firing directly; sympathetic is inverse */
    const vagTarget = fVag;
    const symTarget = 1 - fSym;
    S.vag += dt * (vagTarget - S.vag) / P.tau_v;
    S.sym += dt * (symTarget - S.sym) / P.tau_s;

    /* efferent effect on the circulation */
    S.HR = Math.max(45, Math.min(160, P.HR0 * (1 - P.k_HR_v * (S.vag - 0.5) + P.k_HR_s * (S.sym - 0.5))));
    S.R_tpr = Math.max(0.4, P.R_tpr0 * (1 + P.k_R_s * (S.sym - 0.5)));
    S.E_max = P.E_max0 * (1 + P.k_E_s * (S.sym - 0.5));
    S.V_u = P.V_u0 * (1 - P.k_Vu_s * (S.sym - 0.5));

    bp.P.HR = S.HR; bp.P.R_tpr = S.R_tpr; bp.P.E_max = S.E_max; bp.P.V_u = S.V_u;

    bp.step();
    S.t += dt;
    hist.t.push(S.t); hist.MAP.push(bp.S.P_art); hist.HR.push(S.HR); hist.R_tpr.push(S.R_tpr);
    hist.f_br.push(S.f_br); hist.sym.push(S.sym); hist.vag.push(S.vag);
    for (const k of ['P_eff', 'f_br', 'sym', 'vag', 'HR', 'R_tpr', 'E_max', 'V_u']) if (!Number.isFinite(S[k])) S[k] = 1;
    return S;
  }

  /* mean arterial pressure over the last `seconds` */
  function meanMAP(seconds = 5) {
    const n = hist.t.length;
    const t0 = hist.t[n - 1] - seconds;
    let s = 0, c = 0;
    for (let i = 0; i < n; i++) if (hist.t[i] >= t0) { s += hist.MAP[i]; c++; }
    return c ? s / c : NaN;
  }

  return { S, bp, step, hist, meanMAP, P, dt, t: () => S.t };
}

export default { BARO, createBaroreflex };
