/* Human Atlas — two-node Gagge core–shell thermoregulation (educational only).

   T_core and T_skin with hypothalamic set-point feedback driving shivering
   thermogenesis, cutaneous vasomotor blood flow and evaporative sweating.
   Units: °C, W/m^2, L/h, W.
 */
export const THERMO = {
  T_core0: 37.0, T_skin0: 33.5, setPoint: 37.0,
  massCore: 25, massSkin: 5,        // kg equivalent
  cp: 3470,                          // J/(kg·K) tissue specific heat
  area: 1.8,                         // m^2 body surface
  T_amb: 22,                         // °C
  metab: 100,                        // W basal metabolic heat
  hConv: 5.0,                        // W/(m^2·K) convective+radiative
  sweatGain: 250,                    // W per °C core error (max)
  shiverGain: 200,                   // W per °C core error (max)
  vasoGain: 0.05,                    // kg/s blood flow sensitivity
  dt: 1.0,                           // s
};

export function createThermoregulation(opts = {}) {
  const P = Object.assign({}, THERMO, opts);
  const S = { T_core: P.T_core0, T_skin: P.T_skin0, sweat: 0, shiver: 0, t: 0 };

  function step(dt = P.dt) {
    const err = S.T_core - P.setPoint;
    S.shiver = Math.max(0, Math.min(P.shiverGain, -P.shiverGain * err));
    S.sweat = Math.max(0, Math.min(P.sweatGain, P.sweatGain * err));
    const vaso = Math.max(0, Math.min(1, 0.5 - P.vasoGain * 20 * err));
    const heatLoss = P.hConv * P.area * (S.T_skin - P.T_amb) + S.sweat;
    const blood = 500 * (0.3 + 0.7 * vaso);                       // W core->skin transfer
    const dCore = (P.metab + S.shiver - blood) / (P.massCore * P.cp);
    const dSkin = (blood - heatLoss) / (P.massSkin * P.cp);
    S.T_core += dt * dCore;
    S.T_skin += dt * dSkin;
    S.T_core = Math.max(30, Math.min(42, S.T_core));
    S.T_skin = Math.max(15, Math.min(40, S.T_skin));
    S.t += dt;
    return S;
  }

  function run(seconds = 3600, dt = P.dt) {
    const n = Math.round(seconds / dt);
    for (let i = 0; i < n; i++) step(dt);
    return { T_core: S.T_core, T_skin: S.T_skin, sweat: S.sweat, shiver: S.shiver };
  }

  return { P, S, step, run };
}

export default { THERMO, createThermoregulation };
