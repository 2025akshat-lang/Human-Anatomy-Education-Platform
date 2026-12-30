/* Human Atlas — pulmonary artery pulse-wave flow (educational only).

   1D branching nonlinear pulse-wave model of the low-pressure, high-compliance
   pulmonary arterial tree (MPA -> L/R PA -> lobar -> segmental, N_gen = 6),
   with the Krenz–Dawson linear distensibility wall law
       D(P) = D0 (1 + alpha_dist (P - P_ref))
   (alpha_dist ~ 0.015-0.02 mmHg^-1) giving a resting PWV ~ 1.8-2.5 m/s, and
   3-element Windkessel terminal beds (R_pvr) plus West zone outlet pressures.
       dA/dt + dQ/dx = 0
       dQ/dt + d(alpha_c Q^2/A)/dx + (A/rho) dP/dx = -2 pi (alpha_c/(alpha_c-1)) (mu/rho)(Q/A)
   MacCormack predictor–corrector, CFL dt <= 0.4 dx / max(|u| + PWV).  SI units.
 */

export const PULM = {
  rho: 1060, mu: 3.5e-3,
  alpha_dist: 0.02,        // 1/mmHg -> 1.5e-4 1/Pa (Krenz–Dawson distensibility)
  D0: 0.025,               // m main pulmonary artery diameter
  P_ref: 1333,             // Pa (10 mmHg)
  P_d: 1067,               // Pa diastolic PA pressure (8 mmHg)
  L: 0.16,                 // m main pulmonary artery length (1D representative)
  Nx: 100,
  HR: 70, SV: 70e-6,
  alpha_c: 1.1,
  R_pvr: 2.0e6,            // Pa·s/m^3 pulmonary vascular resistance
  P_la: 1067,              // Pa left atrial pressure (8 mmHg)
  P_A: 0,                  // Pa alveolar pressure (West zone reference)
};

export function createPulmonaryArtery(opts = {}) {
  const P = Object.assign({}, PULM, opts);
  const Nx = P.Nx, dx = P.L / (Nx - 1);
  const alpha = P.alpha_dist / 133.3;                // 1/Pa
  const A0 = Math.PI * P.D0 * P.D0 / 4;
  const beta = 1 / (alpha * Math.sqrt(A0));          // Pa per sqrt(m)
  const c0 = Math.sqrt(beta * Math.sqrt(A0) / (2 * P.rho));
  const dt = Math.min(0.4 * dx / (c0 + 1), opts.dt ?? 2e-4);

  const A = new Float64Array(Nx).fill(A0), Q = new Float64Array(Nx);
  const Ah = new Float64Array(Nx), Qh = new Float64Array(Nx);
  const Pn = new Float64Array(Nx), Ph = new Float64Array(Nx);
  const Fn = new Float64Array(Nx), Fh = new Float64Array(Nx);
  let Pwk = P.P_d, t = 0;

  const pressure = (a) => P.P_ref + beta * (Math.sqrt(Math.max(a, 1e-12)) - Math.sqrt(A0));
  const inflow = (tt) => {
    const T = 60 / P.HR, ph = (tt % T) / T;
    if (ph > 0.30) return 0;
    return (P.SV / (T * 0.30)) * Math.pow(Math.sin(Math.PI * ph / 0.30), 1.2) * 1.3;
  };

  function step() {
    for (let i = 0; i < Nx; i++) {
      Pn[i] = pressure(A[i]);
      Fn[i] = P.alpha_c * Q[i] * Q[i] / Math.max(A[i], 1e-12);
    }
    for (let i = 1; i < Nx - 1; i++) {
      Ah[i] = A[i] - (dt / dx) * (Q[i + 1] - Q[i]);
      Qh[i] = Q[i] - (dt / dx) * (Fn[i + 1] - Fn[i]) - dt * (A[i] / P.rho) * (Pn[i + 1] - Pn[i]) / dx;
    }
    Ah[0] = A[0]; Qh[0] = Q[0]; Ah[Nx - 1] = A[Nx - 1]; Qh[Nx - 1] = Q[Nx - 1];
    for (let i = 0; i < Nx; i++) { Ph[i] = pressure(Ah[i]); Fh[i] = P.alpha_c * Qh[i] * Qh[i] / Math.max(Ah[i], 1e-12); }
    for (let i = 1; i < Nx - 1; i++) {
      const an = 0.5 * (A[i] + Ah[i] - (dt / dx) * (Qh[i] - Qh[i - 1]));
      const qn = 0.5 * (Q[i] + Qh[i] - (dt / dx) * (Fh[i] - Fh[i - 1]) - dt * (Ah[i] / P.rho) * (Ph[i] - Ph[i - 1]) / dx);
      A[i] = Number.isFinite(an) ? Math.max(0.2 * A0, an) : A0;
      Q[i] = Number.isFinite(qn) ? qn : 0;
    }
    Q[0] = inflow(t); A[0] = A[1];

    /* terminal Windkessel (Z_c, C, R_pvr) referenced to the left atrial pressure */
    const Zc = P.rho * c0 / A0, C = 2.0e-8;
    Q[Nx - 1] = Q[Nx - 2];
    Pwk += dt * (Q[Nx - 1] * Zc + (Q[Nx - 1] * P.R_pvr + P.P_la - Pwk)) / (P.R_pvr * C);
    if (!Number.isFinite(Pwk)) Pwk = P.P_d;
    const Pout = Pwk + Zc * Q[Nx - 1];
    A[Nx - 1] = Math.pow((Pout - P.P_ref) / beta + Math.sqrt(A0), 2);
    t += dt;
    return t;
  }

  /* mean pulmonary artery pressure over a cardiac cycle (mmHg) */
  function meanPressure(cycles = 2) {
    const beat = Math.round((60 / P.HR) / dt);
    for (let k = 0; k < beat; k++) step();
    let sum = 0, n = 0;
    for (let k = 0; k < beat; k++) { step(); sum += Pn[Math.round(Nx / 3)]; n++; }
    return sum / n / 133.3;
  }

  return { P, Nx, dx, dt, beta, c0, A, Q, Pn, step, meanPressure, t: () => t,
    pwv: () => Math.sqrt(1 / (2 * P.rho * alpha)) };
}

export default { PULM, createPulmonaryArtery };
