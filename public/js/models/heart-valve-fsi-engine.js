/* Human Atlas — blood flow through heart valves (educational only).

   Korakianitis–Shi reduced-order FSI: leaflet angular momentum ODE driven by the
   pulsatile transvalvular pressure drop and the jet flow, with soft-contact
   penalty walls at theta_closed / theta_open, effective orifice area EOA(theta)
   and the Bernoulli + inertial pressure–flow relation.
   Units: Pa, m, s, kg/m^3, rad.
 */

export const VALVE = {
  rho: 1060,
  C_d: 0.6,                 // discharge coefficient
  L_eff: 0.012,             // m effective length for the inertial term
  EOA_max: 3.0e-4,          // m^2 maximal effective orifice area (normal valve)
  theta_open: 1.25,         // rad fully open
  theta_closed: 0.0,        // rad fully closed (regurgitation preset > 0)
  I_v: 4.0e-9,              // kg·m^2 leaflet moment of inertia
  K_d: 2.0e-6,              // damping
  K_p: 6.0e-5,              // pressure torque coefficient
  K_f: 1.0e-3,              // flow torque coefficient
  K_s: 3.0e-5,              // spring restoring
  theta_0: 0.0,             // rest angle
  dt: 1e-4,                 // s
  HR: 70,
  SV: 70e-6,                // m^3 stroke volume
};

/* pulsatile transvalvular pressure waveform (Pa): forward systole then a short
   diastolic reverse (closing) interval */
export function dPWave(t, T) {
  const ph = (t % T) / T;
  if (ph < 0.30) return 12000 * Math.pow(Math.sin(Math.PI * ph / 0.30), 1.2);
  if (ph < 0.36) return -400;                      // brief closing back-pressure
  return 0;
}

export function createHeartValveFSI(opts = {}) {
  const P = Object.assign({}, VALVE, opts);
  const T = 60 / P.HR;
  const S = { theta: P.theta_closed + 0.02, omega: 0, Q: 0, t: 0, Qprev: 0 };

  const eoa = (theta) => {
    const denom = 1 - Math.cos(P.theta_open);
    const r = denom > 1e-9 ? (1 - Math.cos(theta)) / denom : 0;
    return P.EOA_max * r * r;
  };

  /* Bernoulli + inertial transvalvular pressure relation */
  function dPFor(Q, A, dQdt = 0) {
    if (A <= 1e-14) return 1e9;          // closed orifice: the ventricle pressurises against it
    return (P.rho / (2 * P.C_d * P.C_d * A * A)) * Q * Math.abs(Q)
      + (P.rho * P.L_eff / A) * dQdt;
  }

  /* prescribed cardiac output waveform: forward systolic ejection */
  function forwardQ(t) {
    const ph = (t % T) / T;
    if (ph >= 0.30) return 0;
    const u = ph / 0.30;
    return (P.SV / (T * 0.30)) * Math.pow(Math.sin(Math.PI * u), 1.1);
  }

  function step() {
    const dt = P.dt;
    const ph = (S.t % T) / T;
    const Qsys = forwardQ(S.t);
    const A = eoa(S.theta);
    let Q, dP;
    if (ph < 0.30) {
      /* systole: forward flow from the ventricle into the aorta */
      Q = Qsys;
      const dQdt = (Q - S.Qprev) / dt;
      dP = Math.min(30000, dPFor(Q, A, dQdt));
    } else {
      /* diastole: regurgitant leak through any residual orifice */
      const dPdia = 8000;                        // Pa (aorta - ventricle)
      Q = -P.C_d * A * Math.sqrt(2 * dPdia / P.rho);
      dP = -dPdia;
    }
    S.Qprev = Q;

    /* angular momentum ODE */
    const torque = P.K_p * dP * Math.cos(S.theta) + P.K_f * Q * Math.sin(S.theta)
      - P.K_s * (S.theta - P.theta_0);
    const alpha = (torque - P.K_d * S.omega) / P.I_v;
    S.omega += alpha * dt;
    S.theta += S.omega * dt;

    /* soft contact wall: a tiny residual crack keeps the orifice area > 0 so the
       pressure drop can re-open the leaflet on the next systole */
    const thMin = P.theta_closed + 0.001;
    if (S.theta < thMin) { S.theta = thMin; if (S.omega < 0) S.omega = 0; }
    if (S.theta > P.theta_open) { S.theta = P.theta_open; if (S.omega > 0) S.omega = 0; }
    if (!Number.isFinite(S.theta)) S.theta = P.theta_closed;
    if (!Number.isFinite(S.omega)) S.omega = 0;

    S.Q = Q;
    S.t += dt;
    return { theta: S.theta, Q, dP, eoa: A };
  }

  /* run one cardiac cycle and collect the key metrics */
  function cycle() {
    const steps = Math.round(T / P.dt);
    let peakQ = 0, peakV = 0, peakDP = 0, reverseVol = 0, fwdVol = 0;
    let dpSum = 0, dpN = 0;
    for (let k = 0; k < steps; k++) {
      const r = step();
      const A = eoa(S.theta);
      const v = A > 1e-12 ? S.Q / A : 0;
      const open = S.theta > 0.9 * P.theta_open;      // measure with the valve fully open (ejection)
      if (S.Q > 0) {
        fwdVol += S.Q * P.dt;
        if (open) { if (v > peakV) peakV = v; if (r.dP > peakDP) peakDP = r.dP; dpSum += r.dP; dpN++; }
      } else if (S.Q < 0) reverseVol += -S.Q * P.dt;
      if (Math.abs(S.Q) > peakQ) peakQ = Math.abs(S.Q);
    }
    return { peakQ, peakJet: peakV, peakDP, meanDP: dpN ? dpSum / dpN : 0, forwardVol: fwdVol, reverseVol,
      regurgitantFraction: reverseVol / Math.max(fwdVol + reverseVol, 1e-15) };
  }

  return { P, T, S, step, cycle, eoa };
}

/* presets */
export function valvePreset(name) {
  if (name === 'stenosis') return { EOA_max: 1.0e-4, K_s: 1.2e-4 };       // calcific stenosis
  if (name === 'regurgitation') return { theta_closed: 0.12 };            // incomplete coaptation
  return {};
}

export default { VALVE, dPWave, createHeartValveFSI, valvePreset };
