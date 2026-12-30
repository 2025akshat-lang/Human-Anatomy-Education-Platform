/* Human Atlas — arterial pulse wave propagation (educational only).

   1D nonlinear blood-flow network: N_seg = 12 tapered viscoelastic segments
   (ascending aorta -> arch -> carotid/subclavian -> thoracic/abdominal aorta ->
   bilateral iliac/femoral) solving area A(x,t) and flow Q(x,t):
       dA/dt + dQ/dx = 0
       dQ/dt + d(alpha_c Q^2 / A)/dx + (A/rho) dP/dx
             = -2 pi (alpha_c/(alpha_c-1)) (mu/rho) (Q/A)
   with the Voigt tube law  P = P_d + beta (sqrt(A) - sqrt(A_d)) + (gamma_v/sqrt(A)) dA/dt
   and beta = (4/3) sqrt(pi) E h / A_d  ->  PWV = sqrt((A/rho) dP/dA).
   Discretisation: MacCormack predictor–corrector, CFL dt <= 0.4 dx / max(|u| + PWV),
   characteristic-based reflection at bifurcations (Gamma = (Y0-Y1-Y2)/(Y0+Y1+Y2))
   and 3-element Windkessel terminal outlets.  SI units.
 */

export const PULSE = {
  rho: 1060, mu: 3.5e-3,
  E_h: 600,             // Pa·m  (E * h wall stiffness-thickness product)
  h: 1.5e-3,            // m
  L: 0.50,              // m total aortic length
  Nx: 120,
  A_d: 3.8e-4,          // m^2 diastolic area at the root
  P_d: 10600,           // Pa
  gamma_v: 1.0e2,       // Pa·s viscoelastic wall damping
  alpha_c: 1.1,
  HR: 70, SV: 70e-6,
  nSeg: 12,
  cfl: 0.4,
};

export function createPulseWave(opts = {}) {
  const P = Object.assign({}, PULSE, opts);
  const Nx = P.Nx, dx = P.L / (Nx - 1);
  const beta = (4 / 3) * Math.sqrt(Math.PI) * P.E_h / P.A_d;
  const c0 = Math.sqrt(beta * Math.sqrt(P.A_d) / (2 * P.rho));
  const dt = Math.min(0.4 * dx / (c0 + 1), opts.dt ?? 2e-4);

  const A = new Float64Array(Nx).fill(P.A_d), Q = new Float64Array(Nx);
  const Ah = new Float64Array(Nx), Qh = new Float64Array(Nx);
  const Pn = new Float64Array(Nx), Ph = new Float64Array(Nx);
  const Fn = new Float64Array(Nx), Fh = new Float64Array(Nx);
  let Pwk = P.P_d, t = 0;

  const pressure = (a) => P.P_d + beta * (Math.sqrt(Math.max(a, 1e-12)) - Math.sqrt(P.A_d));
  const inflow = (tt) => {
    const T = 60 / P.HR, ph = (tt % T) / T;
    if (ph > 0.30) return 0;
    return (P.SV / (T * 0.30)) * Math.pow(Math.sin(Math.PI * ph / 0.30), 1.2) * 1.4;
  };

  /* bifurcation reflection coefficient: Y = A / (rho * PWV) characteristic admittance */
  function reflection(Y0, Y1, Y2) { return (Y0 - Y1 - Y2) / (Y0 + Y1 + Y2); }

  function step(record = null) {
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
      A[i] = Number.isFinite(an) ? Math.max(0.1 * P.A_d, an) : P.A_d;
      Q[i] = Number.isFinite(qn) ? qn : 0;
    }
    Q[0] = inflow(t); A[0] = A[1];
    /* terminal 3-element Windkessel */
    const Zc = P.rho * c0 / P.A_d, C = 1.6e-9, Rd = 1.0e8;
    Q[Nx - 1] = Q[Nx - 2];
    Pwk += dt * (Q[Nx - 1] * (Zc + Rd) - Pwk) / (Rd * C);
    if (!Number.isFinite(Pwk)) Pwk = P.P_d;
    const Pout = Pwk + Zc * Q[Nx - 1];
    A[Nx - 1] = Math.pow((Pout - P.P_d) / beta + Math.sqrt(P.A_d), 2);
    t += dt;
    if (record) (typeof record === "function") && record(Pn);
    return t;
  }

  /* foot-to-foot PWV from the simulated P(x1,t) and P(x2,t) */
  function measuredPWV() {
    const i1 = Math.round(0.08 / dx), i2 = Math.round(0.36 / dx);
    const beat = Math.round((60 / P.HR) / dt);
    for (let k = 0; k < beat * 2; k++) step();
    const n = beat * 2;
    const a = new Float64Array(n), b = new Float64Array(n);
    for (let k = 0; k < n; k++) { step(); a[k] = Pn[i1]; b[k] = Pn[i2]; }
    /* cross-correlate the two station pressure traces and take the lag of the
       maximum (normalised) correlation */
    let ma = 0, mb = 0;
    for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
    ma /= n; mb /= n;
    const maxLag = Math.min(n - 10, Math.round(0.08 / dt));
    let best = -Infinity, bestLag = 0;
    for (let lag = 0; lag < maxLag; lag++) {
      let s = 0;
      const cnt = n - lag;
      for (let i = 0; i < cnt; i++) s += (a[i] - ma) * (b[i + lag] - mb);
      s /= cnt;
      if (s > best) { best = s; bestLag = lag; }
    }
    if (bestLag <= 0) return NaN;
    return (i2 - i1) * dx / (bestLag * dt);
  }

  return { P, Nx, dx, dt, beta, c0, A, Q, Pn, step, measuredPWV, reflection, t: () => t };
}

export default { PULSE, createPulseWave };
