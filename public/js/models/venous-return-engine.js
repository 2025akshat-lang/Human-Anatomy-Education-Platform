/* Human Atlas — venous return (educational only).

   Guyton systemic venous-return curve coupled to a collapsible-vein Starling
   resistor, an orthostatic hydrostatic column, a rhythmic skeletal-muscle pump
   and the respiratory thoraco-abdominal pump.  Pressures in mmHg, volumes mL.
       VR = (P_msf - max(P_ra, P_crit)) / R_vr
   P_msf is the mean systemic filling pressure (stressed volume / total
   compliance); P_crit (0 to -2 mmHg) is the great-vein collapse pressure that
   flattens the venous-return curve when P_ra goes strongly negative.
 */

export const VENOUS = {
  P_msf: 7.0,           // mmHg mean systemic filling pressure
  R_vr: 1.4,            // mmHg·min/mL venous resistance
  P_crit: -1.0,         // mmHg Starling-resistor collapse pressure
  P_ra: 0.0,            // mmHg right atrial pressure
  rho: 1060, g: 9.81,
  tilt: 0,              // 0 = supine, 1 = standing
  legLength: 1.1,       // m hydrostatic column
  pumpRate: 1.2,        // Hz calf muscle pump
  pumpAmplitude: 25,    // mmHg per beat
  valves: 1,            // 1 = competent, 0 = refluxing
  dt: 0.002,            // s
};

export function createVenousReturn(opts = {}) {
  const P = Object.assign({}, VENOUS, opts);
  const S = { P_ra: P.P_ra, t: 0, footP: 0, legVol: 0 };

  /* Guyton venous return with the Starling-resistor plateau */
  function venousReturn(Pra) {
    const effective = Math.max(Pra, P.P_crit);
    return (P.P_msf - effective) / P.R_vr;
  }

  /* Starling cardiac-output curve (Frank–Starling) */
  function cardiacOutput(Pra) {
    return Math.max(0, 4.5 + 3.0 * (Pra - 2) / 4);
  }

  /* equilibrium operating point: CO(P_ra) = VR(P_ra) */
  function equilibrium() {
    let lo = -8, hi = 12;
    for (let i = 0; i < 80; i++) {
      const mid = 0.5 * (lo + hi);
      if (cardiacOutput(mid) > venousReturn(mid)) hi = mid; else lo = mid;
    }
    const Pra = 0.5 * (lo + hi);
    return { P_ra: Pra, flow: venousReturn(Pra) };
  }

  /* one step of the leg venous chain: hydrostatic column + muscle pump + valves */
  function step() {
    const dt = P.dt;
    const hydro = P.rho * P.g * P.legLength * Math.sin(Math.PI / 2 * P.tilt) / 133.3;   // mmHg
    const pulse = Math.max(0, Math.sin(2 * Math.PI * P.pumpRate * S.t)) * P.pumpAmplitude * P.tilt;
    /* competent valves convert the muscle pump into forward flow; reflux leaks back */
    const pumpEffect = P.valves >= 0.5 ? pulse : pulse * 0.25;
    S.footP = P.P_ra + hydro - pumpEffect;
    S.legVol += dt * (venousReturn(P.P_ra) - cardiacOutput(P.P_ra)) * 60;
    S.t += dt;
    if (!Number.isFinite(S.footP)) S.footP = P.P_ra;
    return S.footP;
  }

  /* steady-state foot venous pressure with/without the muscle pump */
  function footPressure(stand = true) {
    const hydro = P.rho * P.g * P.legLength * Math.sin(Math.PI / 2 * (stand ? 1 : 0)) / 133.3;
    const pump = stand && P.valves >= 0.5 ? P.pumpAmplitude * 0.8 : 0;
    return P.P_ra + hydro - pump;
  }

  return { P, S, venousReturn, cardiacOutput, equilibrium, step, footPressure, t: () => S.t };
}

export default { VENOUS, createVenousReturn };
