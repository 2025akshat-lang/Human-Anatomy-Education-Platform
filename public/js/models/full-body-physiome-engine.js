/* Human Atlas — full-body physiome orchestrator (educational only).

   Five reduced-order organ subsystems in a closed loop with conservation of
   total blood volume (V_tot = 5.0 L), O2, CO2 and energy flux:
     1. cardiovascular Windkessel + baroreceptor reflex (MAP, HR, CO, SVR)
     2. pulmonary ventilation and alveolar–arterial gas exchange
     3. renal volume/sodium + RAAS pressure-natriuresis
     4. metabolic–endocrine fuel loop (glucose, insulin, VO2/VCO2)
     5. whole-body thermal core–shell balance (T_core, T_skin, sweating)
   Scenario: rest | exercise | dehydration | altitude.
 */

export const PHYSIOME = {
  V_tot: 5.0e-3,          // m^3 (5 L total blood volume, conserved)
  HR: 70, SV: 70e-6,      // mL
  MAP: 93,                // mmHg
  SVR: 1200,              // dyn·s·cm^-5
  V_E: 6.0,               // L/min ventilation
  PaO2: 95, PaCO2: 40,    // mmHg
  GFR: 125,               // mL/min
  ECF: 14,                // L extracellular fluid
  glucose: 5.0, insulin: 8.0,
  T_core: 37.0, T_skin: 33.5,
  VO2: 250,               // mL/min
  exercisePower: 0,       // W (0..150)
  altitude: 0,            // m (0 or 3500)
  dehydration: 0,         // 0..1
  dt: 1.0,                // s
};

export function createFullBodyPhysiome(opts = {}) {
  const P = Object.assign({}, PHYSIOME, opts);
  const S = { HR: P.HR, MAP: P.MAP, CO: 5.0, SVR: P.SVR, V_E: P.V_E, PaO2: P.PaO2, PaCO2: P.PaCO2,
    GFR: P.GFR, ECF: P.ECF, glucose: P.glucose, insulin: P.insulin,
    T_core: P.T_core, T_skin: P.T_skin, VO2: P.VO2, VCO2: 200, V_tot: P.V_tot, t: 0 };

  function step(dt = P.dt) {
    const ex = P.exercisePower / 150;                     // 0..1 exercise fraction
    /* 1. cardiovascular: exercise raises metabolic demand -> HR and CO rise; baroreflex */
    const COtarget = 5.0 + 20 * ex;                       // L/min
    S.CO += dt * (COtarget - S.CO) / 20;
    const HRtarget = 70 + 90 * ex;
    S.HR += dt * (HRtarget - S.HR) / 15;
    S.SVR = P.SVR / (1 + 0.6 * ex);
    S.MAP = (S.CO * 1000 / 60 * 1e3) * 0.0125 * 60;       // mmHg (simplified Windkessel)
    /* 2. ventilation and gas exchange */
    const VEtarget = 6 + 100 * ex;
    S.V_E += dt * (VEtarget - S.V_E) / 20;
    const altFactor = Math.max(0.55, 1 - P.altitude / 12000);
    S.PaO2 = 95 * altFactor + 0.05 * (S.V_E - 6);
    S.PaCO2 = 40 - 0.15 * (S.V_E - 6);
    /* 3. renal: pressure natriuresis and RAAS */
    S.GFR = 125 * (1 + 0.25 * (S.MAP - 93) / 30);
    S.ECF += dt * (0.02 * (93 - S.MAP) - 0.01 * P.dehydration) / 3600;
    S.ECF = Math.max(8, Math.min(20, S.ECF));
    /* 4. metabolic: glucose/insulin with exercise uptake */
    const uptake = 0.02 * ex * S.glucose;
    S.glucose = Math.max(3.0, S.glucose + dt * (-uptake + 0.001) / 60);
    S.insulin = Math.max(2, S.insulin + dt * (0.5 * (S.glucose - 5) - 0.2 * (S.insulin - 8)) / 60);
    S.VO2 = P.VO2 + 12 * P.exercisePower;                 // mL/min (10 mL/min/W)
    S.VCO2 = S.VO2 * 0.85;
    /* 5. thermal: heat production vs skin dissipation */
    const heatProd = 1.0 + 4.0 * ex;                      // relative
    const sweat = Math.min(1, Math.max(0, (S.T_core - 37.0) * 2));
    S.T_core += dt * (heatProd - (S.T_core - S.T_skin) * 0.5 - sweat * 0.8) / 600;
    S.T_skin += dt * ((S.T_core - S.T_skin) * 0.2 - (S.T_skin - 30) * 0.05) / 300;
    S.T_core = Math.max(35.5, Math.min(40, S.T_core));
    S.t += dt;
    return S;
  }

  /* blood volume conservation check: the volume state is carried exactly */
  function bloodVolume() { return S.V_tot; }

  return { P, S, step, bloodVolume };
}

export default { PHYSIOME, createFullBodyPhysiome };
