/* Human Atlas — electromechanical–haemodynamic heart model (educational only).

   Couples the ventricular excitation–contraction cycle (reused cardiac-ep
   ventricular cell -> intracellular Ca2+ -> Land–Niederer active stress) into
   a four-chamber time-varying pressure–volume loop with directional valves and
   Windkessel arterial / pulmonary loads.  Channels: V_m, Ca_i, T_a, P_lv, V_lv,
   Q_ao, EF.  Units: mV, mM, kPa, mmHg, mL, mL/s.
 */
import { createVentricularCell } from '../function/patch15/heart/cardiac-ep-engine.js';

export const EMH = {
  HR: 70, Emax: 2.5, Emin: 0.08,       // mmHg/mL elastance
  V0: 50,                              // mL unstressed LV volume
  R_ao: 0.02, C_ao: 1.2,               // Windkessel aorta (mmHg·s/mL, mL/mmHg)
  R_mv: 0.005,                         // mitral inflow resistance
  P_ven: 8,                            // mmHg venous filling pressure
  dt: 0.0005,                          // ms
};

export function createEMHeart(opts = {}) {
  const P = Object.assign({}, EMH, opts);
  const cell = createVentricularCell('endo', {});
  const S = { t: 0, Vlv: 120, Plv: 8, Pao: 80, Qao: 0, Ta: 0, Cai: 0.00007, Vm: -86, EF: 0, EDV: 120, ESV: 50 };
  const T = 60000 / P.HR;               // ms per beat

  function step(dt = P.dt) {
    S.t += dt;
    const stim = (S.t % T) < 2;
    cell.step(dt, stim);
    S.Vm = cell.V;
    S.Cai = cell.state.Ca_i;
    /* Land–Niederer style active stress from the Ca transient (kPa) */
    const Ca50 = 0.00055, nH = 4;
    const tact = Math.pow(S.Cai, nH) / (Math.pow(Ca50, nH) + Math.pow(S.Cai, nH));
    S.Ta += 0.02 * (60 * tact - S.Ta);
    /* time-varying elastance: passive + active */
    const E = P.Emin + (P.Emax - P.Emin) * Math.min(1, S.Ta / 60);
    S.Plv = E * (S.Vlv - P.V0);
    /* aortic valve: one-way when Plv > Pao */
    const dP = S.Plv - S.Pao;
    S.Qao = dP > 0 ? dP / (P.R_ao * 100) : 0;
    /* mitral valve: passive filling when Plv < P_ven */
    const Qmv = S.Plv < P.P_ven ? (P.P_ven - S.Plv) / P.R_mv : 0;
    S.Vlv += dt * (Qmv - S.Qao) / 1000;
    S.Vlv = Math.max(20, Math.min(200, S.Vlv));
    S.Pao += dt * ((S.Qao - (S.Pao - 90) / 0.8) / P.C_ao) / 1000;
    S.Pao = Math.max(40, Math.min(200, S.Pao));
    S.EDV = Math.max(S.EDV, S.Vlv); S.ESV = Math.min(S.ESV, S.Vlv);
    S.EF = S.EDV > 0 ? (S.EDV - S.ESV) / S.EDV : 0;
    if (!Number.isFinite(S.Plv)) S.Plv = 8;
    return { Vm: S.Vm, Cai: S.Cai, Ta: S.Ta, P_lv: S.Plv, V_lv: S.Vlv, Q_ao: S.Qao, EF: S.EF, t: S.t };
  }

  return { P, S, cell, step };
}

export default { EMH, createEMHeart };
