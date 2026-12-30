/* Human Atlas — pharmacodynamic response (educational only).

   Direct and indirect turnover Emax / sigmoid Hill effect-compartment model
       E = E0 + Emax * Ce^n / (EC50^n + Ce^n)
   with an equilibration rate k_e0 producing concentration–effect hysteresis
   loops when the effect site lags the plasma.  Units: mg/L, arbitrary effect.
 */
export const PD = {
  E0: 0, Emax: 1.0, EC50: 1.0, hill: 1.5,
  ke0: 0.3,                // 1/h effect-site equilibration
  plasma: null,            // optional concentration array
  dt: 0.05,                // h
};

export function hillEffect(Ce, p = PD) {
  const cn = Math.pow(Math.max(Ce, 0), p.hill);
  return p.E0 + p.Emax * cn / (Math.pow(p.EC50, p.hill) + cn);
}

export function createPDResponse(opts = {}) {
  const P = Object.assign({}, PD, opts);
  let Ce = 0;
  const trace = [];

  function step(Cp, dt = P.dt) {
    Ce += dt * P.ke0 * (Cp - Ce);
    const E = hillEffect(Ce, P);
    trace.push({ Cp, Ce, E });
    return E;
  }

  /* indirect turnover response: dR/dt = kin (1 + E) - kout R */
  function turnover(Cp, dt = P.dt, state = { R: 1 }) {
    Ce += dt * P.ke0 * (Cp - Ce);
    const E = hillEffect(Ce, P);
    const kin = 1, kout = 1;
    state.R = Math.max(0, state.R + dt * (kin * (1 + E) - kout * state.R));
    return state.R;
  }

  return { P, step, turnover, trace, get Ce() { return Ce; } };
}

export default { PD, hillEffect, createPDResponse };
