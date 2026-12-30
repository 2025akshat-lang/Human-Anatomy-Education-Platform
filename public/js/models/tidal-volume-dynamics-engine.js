/* Human Atlas — single-compartment RC lung mechanics (educational only).

       R_aw dV/dt + V / C_rs = P_mus(t) + P_vent(t)
   with dynamic hyperinflation / auto-PEEP when the expiratory time constant
   tau = R_aw * C_rs exceeds the available expiratory time.  Units: L, s,
   cmH2O, cmH2O/(L/s), L/cmH2O.
 */
export const TIDAL = {
  R_aw: 3.0,             // cmH2O/(L/s)
  C_rs: 0.06,            // L/cmH2O
  P_mus: 8.0,            // cmH2O inspiratory muscle pressure
  P_vent: 0.0,           // cmH2O ventilator pressure
  RR: 15,                // breaths/min
  duty: 0.33,            // inspiratory fraction of the cycle
  dt: 0.005,             // s
};

export function createTidalDynamics(opts = {}) {
  const P = Object.assign({}, TIDAL, opts);
  const S = { V: 0, t: 0, PEEP: 0 };
  const tau = P.R_aw * P.C_rs;

  function step(dt = P.dt) {
    const T = 60 / P.RR;
    const ph = (S.t % T) / T;
    const driving = ph < P.duty ? P.P_mus + P.P_vent : 0;
    const dV = (driving - S.V / P.C_rs) / P.R_aw;
    S.V += dt * dV;
    if (S.V < 0) S.V = 0;
    S.t += dt;
    return S.V;
  }

  function run(cycles = 10, dt = P.dt) {
    const T = 60 / P.RR;
    const n = Math.round(cycles * T / dt);
    let vmax = 0, vend = 0;
    for (let i = 0; i < n; i++) { const v = step(dt); vmax = Math.max(vmax, v); vend = v; }
    /* auto-PEEP: end-expiratory alveolar pressure above the set PEEP */
    S.PEEP = vend / P.C_rs;
    return { TV: vmax - vend, endExpVolume: vend, autoPEEP: S.PEEP, tau };
  }

  return { P, S, tau, step, run };
}

export default { TIDAL, createTidalDynamics };
