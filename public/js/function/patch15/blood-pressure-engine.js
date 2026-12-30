/* Human Atlas — nonlinear blood pressure regulation model (educational only).

   Lumped pulsatile Windkessel + time-varying left-ventricular elastance.
   Units: pressure mmHg, volume mL, flow mL/s, time s.
     E_lv(t) = E_min + (E_max - E_min) * e_n(t_cycle / T_sys)   (double Hill)
     P_lv(t) = E_lv(t) * (V_lv(t) - V_0)
     Q_valve = max(0, (P_up - P_down) / R_valve)
     C_art dP_art/dt = Q_ao - (P_art - P_ven) / R_tpr
     C_ven dP_ven/dt = (P_art - P_ven) / R_tpr - Q_mv
 */

export const BP = {
  HR: 75,                 // beats/min
  E_min: 0.06, E_max: 4.5,   // mmHg/mL
  V_0: 15,                // mL
  T_sys: 0.30,            // s (systolic fraction of the cycle)
  C_art: 1.3,             // mL/mmHg
  C_ven: 60,              // mL/mmHg
  R_tpr: 1.2,             // mmHg·s/mL
  R_mv: 0.005,            // mmHg·s/mL (mitral)
  R_ao: 0.01,             // mmHg·s/mL (aortic)
  V_total: 5000,          // mL
  V_u: 4400,              // mL unstressed venous volume
  V_lv_0: 120,            // mL end-diastolic starting volume
  dt: 0.001,
};

const hill = (x, n) => Math.pow(x, n) / (1 + Math.pow(x, n));

export function createBloodPressure(opts = {}) {
  const P = Object.assign({}, BP, opts);
  const dt = opts.dt ?? P.dt;

  /* volume-based Windkessel: V_lv + V_art + V_ven = V_total */
  const S = { V_lv: P.V_lv_0, V_art: P.C_art * 90, V_ven: P.V_total - P.V_lv_0 - P.C_art * 90, t: 0,
    P_lv: 6, P_art: 90, P_ven: 6, Q_ao: 0, Q_mv: 0, E: P.E_min };
  const hist = { t: [], P_art: [], P_lv: [], V_lv: [] };

  function activation(phase) {
    const p = ((phase % 1) + 1) % 1;
    if (p > 0.6) return 0;
    return hill(p / 0.15, 1.9) * hill((0.6 - p) / 0.15, 1.9);
  }
  function elastance(t) {
    const phase = (t * P.HR / 60) % 1;
    return P.E_min + (P.E_max - P.E_min) * activation(phase);
  }

  function deriv(s, tt) {
    const E = elastance(tt);
    const P_art = s.V_art / P.C_art;
    const P_ven = Math.max(0, (s.V_ven - P.V_u) / P.C_ven);
    const P_lv = E * (s.V_lv - P.V_0);
    const Q_mv = P_ven > P_lv ? (P_ven - P_lv) / P.R_mv : 0;
    const Q_ao = P_lv > P_art ? (P_lv - P_art) / P.R_ao : 0;
    const Q_tpr = (P_art - P_ven) / P.R_tpr;
    return {
      dV_lv: Q_mv - Q_ao, dV_art: Q_ao - Q_tpr, dV_ven: Q_tpr - Q_mv,
      P_lv, P_art, P_ven, Q_mv, Q_ao, E,
    };
  }

  function step() {
    const s = S;
    const k1 = deriv(s, s.t);
    const s2 = { V_lv: s.V_lv + dt / 2 * k1.dV_lv, V_art: s.V_art + dt / 2 * k1.dV_art, V_ven: s.V_ven + dt / 2 * k1.dV_ven, t: s.t + dt / 2 };
    const k2 = deriv(s2, s2.t);
    const s3 = { V_lv: s.V_lv + dt / 2 * k2.dV_lv, V_art: s.V_art + dt / 2 * k2.dV_art, V_ven: s.V_ven + dt / 2 * k2.dV_ven, t: s.t + dt / 2 };
    const k3 = deriv(s3, s3.t);
    const s4 = { V_lv: s.V_lv + dt * k3.dV_lv, V_art: s.V_art + dt * k3.dV_art, V_ven: s.V_ven + dt * k3.dV_ven, t: s.t + dt };
    const k4 = deriv(s4, s4.t);
    s.V_lv = Math.max(20, s.V_lv + dt / 6 * (k1.dV_lv + 2 * k2.dV_lv + 2 * k3.dV_lv + k4.dV_lv));
    s.V_art = Math.max(5, s.V_art + dt / 6 * (k1.dV_art + 2 * k2.dV_art + 2 * k3.dV_art + k4.dV_art));
    s.V_ven = Math.max(10, s.V_ven + dt / 6 * (k1.dV_ven + 2 * k2.dV_ven + 2 * k3.dV_ven + k4.dV_ven));
    s.t += dt;
    const d = deriv(s, s.t);
    s.P_lv = d.P_lv; s.P_art = d.P_art; s.P_ven = d.P_ven; s.Q_mv = d.Q_mv; s.Q_ao = d.Q_ao; s.E = d.E;
    for (const k of ['V_lv', 'V_art', 'V_ven', 'P_art', 'P_lv', 'P_ven']) if (!Number.isFinite(s[k])) s[k] = 1;
    hist.t.push(s.t); hist.P_art.push(s.P_art); hist.P_lv.push(s.P_lv); hist.V_lv.push(s.V_lv);
    return s;
  }

  function summary(beats = 3) {
    const n = hist.t.length;
    if (n < 100) return null;
    const cycle = 60 / P.HR;
    const tEnd = hist.t[n - 1];
    const tStart = tEnd - beats * cycle;
    let sbp = -Infinity, dbp = Infinity, map = 0, cnt = 0, edv = -Infinity, esv = Infinity;
    for (let i = 0; i < n; i++) {
      if (hist.t[i] < tStart) continue;
      const p = hist.P_art[i];
      if (p > sbp) sbp = p;
      if (p < dbp) dbp = p;
      map += p; cnt++;
      const v = hist.V_lv[i];
      if (v > edv) edv = v;
      if (v < esv) esv = v;
    }
    map /= cnt || 1;
    const sv = edv - esv;
    return { SBP: sbp, DBP: dbp, MAP: map, PP: sbp - dbp, SV: sv, CO: P.HR * sv / 1000, EDV: edv, ESV: esv };
  }

  /* educational perturbations: volume loss / gain acts on the venous pool */
  function removeVolume(mL) { S.V_ven = Math.max(50, S.V_ven - mL); }

  return { S, step, hist, summary, elastance, removeVolume, P, dt, t: () => S.t };
}

export default { BP, createBloodPressure };
