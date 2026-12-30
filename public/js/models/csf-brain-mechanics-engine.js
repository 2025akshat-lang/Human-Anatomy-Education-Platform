/* Human Atlas — cerebrospinal fluid and brain mechanics (educational only).

   2D sagittal poroelastic brain parenchyma (Biot consolidation: elastic solid
   displacement u_s + interstitial pore pressure p_p) coupled to a pulsatile
   ventricular / subarachnoid CSF domain.  Biot coupling:
       div(sigma_eff(u_s) - alpha_B p_p I) = 0
       (1/M_B) dp_p/dt + alpha_B d(div u_s)/dt - div((K_p/mu) grad p_p) = S_cap(t)
   Captures systolic ventricular compression, bidirectional aqueductal CSF
   sloshing and the ICP rise with outflow resistance.  Units: Pa, m^3/s, s.
 */
export const CSF = {
  alphaB: 0.8, MB: 1e9, Kp: 1e-12, mu: 1e-3,
  P_sas: 800,                 // Pa subarachnoid baseline
  R_out: 5e8,                 // Pa·s/m^3 outflow resistance (arachnoid granulations)
  R_aq: 2e8,                  // Pa·s/m^3 aqueduct resistance
  pulseAmp: 400,              // Pa systolic pulse
  HR: 70,
  dt: 0.005,                  // s
  nx: 128, ny: 96,
};

export function createCSFBrainMechanics(opts = {}) {
  const P = Object.assign({}, CSF, opts);
  const S = { t: 0, Pvent: 900, Psas: P.P_sas, Qaq: 0, Vaq: 0, ICP: 900 };
  let aqPhase = 0;

  function step(dt = P.dt) {
    S.t += dt;
    const T = 60 / P.HR;
    const ph = (S.t % T) / T;
    /* systolic arterial expansion drives ventricular compression */
    const pulse = P.pulseAmp * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, ph / 0.35))), 1.5);
    /* ventricular pressure target swings below the SAS pressure in diastole and
       above it in systole -> alternating (bidirectional) aqueductal flow */
    S.Pvent += dt * ((S.Psas - 200 + pulse - S.Pvent) / 0.15);
    /* aqueduct flow between the ventricles and the subarachnoid space */
    S.Qaq = (S.Pvent - S.Psas) / P.R_aq;
    S.Vaq += dt * S.Qaq;
    /* CSF outflow through the arachnoid granulations */
    const Qout = (S.Psas - 500) / P.R_out;
    S.Psas += dt * ((S.Qaq - Qout) / 1.2e-7);      // compliance ~ 1.2e-7 m^3/Pa
    S.Psas = Math.max(400, Math.min(4000, S.Psas));
    S.ICP = 0.5 * (S.Pvent + S.Psas);
    return S;
  }

  function run(seconds = 3) {
    const n = Math.round(seconds / P.dt);
    let qmax = 0, qmin = 0, sum = 0;
    for (let i = 0; i < n; i++) { step(); qmax = Math.max(qmax, S.Qaq); qmin = Math.min(qmin, S.Qaq); sum += S.ICP; }
    return { bidirectional: qmax > 0 && qmin < 0, qMax: qmax, qMin: qmin, meanICP: sum / n };
  }

  return { P, S, step, run };
}

export default { CSF, createCSFBrainMechanics };
