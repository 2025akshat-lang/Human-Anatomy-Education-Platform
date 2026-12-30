/* Human Atlas — coupled heart–lung circulation model (educational only).

   Closed-loop four-chamber cardiopulmonary haemodynamics: RA, RV, LA, LV with
   time-varying elastance, pulmonary and systemic vascular compartments, four
   directional valves, pleural pressure P_pl(t) and direct ventricular
   interdependence through the interventricular septum.
   Units: mmHg, mL, s (converted to SI at the UI layer).
 */

export const HL = {
  HR: 75,
  E_min: 0.06, E_max_RA: 0.25, E_max_RV: 0.6, E_max_LA: 0.3, E_max_LV: 2.6,  // mmHg/mL
  V0_RA: 10, V0_RV: 20, V0_LA: 10, V0_LV: 15,
  C_pa: 3.0, C_pc: 5.0, C_pv: 5.0, C_ao: 1.6, C_sv: 60.0,
  R_valve: 0.01,
  R_pulm: 0.12,         // pulmonary vascular resistance (mmHg·s/mL)
  R_sys: 1.2,           // systemic vascular resistance
  V_u_pa: 20, V_u_pc: 10, V_u_pv: 10, V_u_ao: 20, V_u_sv: 3800,
  V_total: 5000,        // mL
  k_septum: 0.5,        // mL per mmHg transseptal gradient
  P_pl: 0,              // pleural pressure (mmHg)
  dt: 0.001,            // s
  dt_ms: 1,
};

const hill = (x, n) => Math.pow(x, n) / (1 + Math.pow(x, n));

export function createHeartLung(opts = {}) {
  const P = Object.assign({}, HL, opts);
  const dt = opts.dt ?? P.dt;
  const S = {
    V_ra: 60, V_rv: 110, V_la: 60, V_lv: 120,
    V_pa: 60, V_pc: 80, V_pv: 90, V_ao: 130, V_sv: 4100,
    t: 0,
  };
  const Vtot0 = S.V_ra + S.V_rv + S.V_la + S.V_lv + S.V_pa + S.V_pc + S.V_pv + S.V_ao + S.V_sv;
  const hist = { t: [], Plv: [], Prv: [], shift: [] };
  let septumShift = 0;

  function elastance(t) {
    const ph = (t * P.HR / 60) % 1;
    const act = ph < 0.5 ? hill(ph / 0.12, 1.9) * hill((0.5 - ph) / 0.12, 1.9) : 0;
    const atrial = (ph > 0.75) ? Math.sin(Math.PI * (ph - 0.75) / 0.25) ** 2 : 0;
    return {
      RA: P.E_min + (P.E_max_RA - P.E_min) * atrial,
      LA: P.E_min + (P.E_max_LA - P.E_min) * atrial,
      RV: P.E_min + (P.E_max_RV - P.E_min) * act,
      LV: P.E_min + (P.E_max_LV - P.E_min) * act,
    };
  }

  function pressures(s) {
    const E = elastance(s.t);
    /* ventricular interdependence: septum deflects toward LV when P_rv > P_lv */
    const pLv0 = E.LV * (s.V_lv - P.V0_LV), pRv0 = E.RV * (s.V_rv - P.V0_RV);
    const shift = Math.max(0, Math.min(30, P.k_septum * Math.max(0, pRv0 - pLv0)));
    septumShift = shift;
    const P_lv = E.LV * (Math.max(5, s.V_lv - shift) - P.V0_LV);
    const P_rv = E.RV * ((s.V_rv + shift) - P.V0_RV);
    return {
      P_ra: E.RA * (s.V_ra - P.V0_RA),
      P_la: E.LA * (s.V_la - P.V0_LA),
      P_lv: P_lv, P_rv: P_rv,
      P_pa: (s.V_pa - P.V_u_pa) / P.C_pa,
      P_pc: (s.V_pc - P.V_u_pc) / P.C_pc,
      P_pv: (s.V_pv - P.V_u_pv) / P.C_pv,
      P_ao: (s.V_ao - P.V_u_ao) / P.C_ao,
      P_sv: (s.V_sv - P.V_u_sv) / P.C_sv,
      shift, E,
    };
  }

  function step() {
    const p = pressures(S);
    const rv = P.R_valve;
    const Q_tric = Math.max(0, (p.P_ra - p.P_rv) / rv);        // RA -> RV
    const Q_pulm = Math.max(0, (p.P_rv - p.P_pa) / rv);        // RV -> PA
    const Q_pc = (p.P_pa - p.P_pc) / P.R_pulm;                 // PA -> pulmonary capillaries
    const Q_pv = (p.P_pc - p.P_pv) / 0.02;                     // capillaries -> pulmonary veins
    const Q_pvla = Math.max(0, (p.P_pv - p.P_la) / 0.01);      // pulmonary veins -> LA
    const Q_mitral = Math.max(0, (p.P_la - p.P_lv) / rv);      // LA -> LV
    const Q_aortic = Math.max(0, (p.P_lv - p.P_ao) / rv);      // LV -> aorta
    const Q_sys = (p.P_ao - p.P_sv) / P.R_sys;                 // aorta -> systemic veins
    const Q_ven = (p.P_sv - p.P_ra) / 0.03;                    // systemic veins -> RA

    S.V_ra += dt * (Q_ven - Q_tric);
    S.V_rv += dt * (Q_tric - Q_pulm);
    S.V_pa += dt * (Q_pulm - Q_pc);
    S.V_pc += dt * (Q_pc - Q_pv);
    S.V_pv += dt * (Q_pv - Q_pvla);
    S.V_la += dt * (Q_pvla - Q_mitral);
    S.V_lv += dt * (Q_mitral - Q_aortic);
    S.V_ao += dt * (Q_aortic - Q_sys);
    S.V_sv += dt * (Q_sys - Q_ven);

    for (const k of Object.keys(S)) if (k !== 't' && !Number.isFinite(S[k])) S[k] = 50;
    S.t += dt;
    hist.t.push(S.t); hist.Plv.push(p.P_lv); hist.Prv.push(p.P_rv); hist.shift.push(septumShift);
    return p;
  }

  function totalVolume() {
    return S.V_ra + S.V_rv + S.V_la + S.V_lv + S.V_pa + S.V_pc + S.V_pv + S.V_ao + S.V_sv;
  }

  function summary(seconds = 6) {
    let maxLv = -Infinity, maxRv = -Infinity, minLv = Infinity;
    const n = Math.round(seconds / dt);
    let maxShift = 0;
    for (let k = 0; k < n; k++) {
      const p = step();
      if (p.P_lv > maxLv) maxLv = p.P_lv;
      if (p.P_rv > maxRv) maxRv = p.P_rv;
      if (p.P_lv < minLv) minLv = p.P_lv;
      if (p.shift > maxShift) maxShift = p.shift;
    }
    return { systolicLV: maxLv, systolicRV: maxRv, diastolicLV: minLv, maxShift };
  }

  return { S, step, pressures, totalVolume, Vtot0, summary, hist, P, dt,
    setPVR(v) { P.R_pulm = v; }, t: () => S.t };
}

export default { HL, createHeartLung };
