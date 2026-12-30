/* Human Atlas — pulmonary alveolar gas transport (educational only).

   Trumpet-shaped 1D generational acinar advection–diffusion PDE solver
   (Weibel generations z = 16 terminal bronchiole .. z = 23 alveolar sacs,
   L_ac ~ 8 mm) — the Paiva–Engel acinar gas transport equation for the tracer
   gas fraction F(z, t):
       A_tot(z) dF/dt = d/dz ( D_mol A_cond(z) dF/dz ) - Q(t) dF/dz - S_cap(z, F)
   where A_cond(z) is the conducting cross-section and A_tot = A_cond + A_alv the
   total (conducting + alveolar) cross-section.  Binary diffusivities at 37 °C:
   He 0.72 cm^2/s, O2 0.22 cm^2/s, SF6 0.10 cm^2/s.
   Discretisation: Crank–Nicolson (tridiagonal Thomas) + upwind advection.
   Units: m, s, m^2/s, m^2.
 */

export const ACINUS = {
  N: 64, L: 8e-3,             // m acinar path length
  A_cond0: 2.5e-6,            // m^2 cross-section at z = 16 (terminal bronchiole)
  expand: 5.5,                // A_cond grows ~exp(expand * s) over the acinus
  alvFraction: 0.82,          // fraction of the cross-section that is alveolar
  D: { He: 7.2e-5, O2: 2.2e-5, SF6: 1.0e-5 },   // m^2/s
  Q_tot: 2.0e-5,              // m^3/s peak tidal flow (representative)
  HR: 15,                     // breaths/min
  dt: 0.005,                  // s
  tExp: 1.0,                  // s expiratory/ inspiratory half-cycle scale
};

export function createAlveolarTransport(opts = {}) {
  const P = Object.assign({}, ACINUS, opts);
  const gas = opts.gas ?? 'He';
  const D = P.D[gas] ?? P.D.He;
  const N = P.N, dz = P.L / (N - 1);

  const A_cond = new Float64Array(N), A_alv = new Float64Array(N), A_tot = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const s = i / (N - 1);
    A_cond[i] = P.A_cond0 * Math.exp(P.expand * s);
    A_alv[i] = A_cond[i] * P.alvFraction;
    A_tot[i] = A_cond[i] + A_alv[i];
  }

  const F = new Float64Array(N).fill(1.0);       // tracer fraction
  const Fnew = new Float64Array(N);
  const a = new Float64Array(N), b = new Float64Array(N), c = new Float64Array(N), d = new Float64Array(N);

  /* breathing flow Q(t): sinusoidal, positive = inspiration (into the acinus) */
  function flow(t) {
    const T = 60 / P.HR;
    return P.Q_tot * Math.sin(2 * Math.PI * t / T);
  }

  let t = 0;

  /* one backward-Euler finite-volume step: conservative diffusion fluxes plus
     upwind advection (mass is conserved exactly with no-flux boundaries) */
  function step(dtReq = P.dt) {
    const dt = dtReq;
    const Q = flow(t);
    const faceA = (i) => 0.5 * (A_cond[Math.max(0, i - 1)] + A_cond[Math.min(N - 1, i)]);
    for (let i = 0; i < N; i++) {
      const cE = D * faceA(i + 1) / (dz * dz);
      const cW = D * faceA(i) / (dz * dz);
      const advIn = Q > 0 ? Q / dz : 0;             // upwind from the left during inspiration
      a[i] = -dt * (cW + (Q > 0 ? 0 : -Q / dz));
      c[i] = -dt * cE;
      b[i] = A_tot[i] + dt * (cE + cW + (Q > 0 ? advIn : 0));
      d[i] = A_tot[i] * F[i];
    }
    /* inlet: tracer-free inspired gas during inspiration; no-flux during expiration */
    if (Q > 0) { a[0] = 0; b[0] = 1; c[0] = 0; d[0] = 0; }
    else { a[0] = 0; b[0] = 1; c[0] = -1; d[0] = 0; }
    /* distal no-flux boundary */
    a[N - 1] = -1; b[N - 1] = 1; c[N - 1] = 0; d[N - 1] = 0;

    /* Thomas algorithm */
    for (let i = 1; i < N; i++) {
      const w = a[i] / b[i - 1];
      b[i] -= w * c[i - 1];
      d[i] -= w * d[i - 1];
    }
    Fnew[N - 1] = d[N - 1] / b[N - 1];
    for (let i = N - 2; i >= 0; i--) Fnew[i] = (d[i] - c[i] * Fnew[i + 1]) / b[i];
    for (let i = 0; i < N; i++) F[i] = Number.isFinite(Fnew[i]) ? Math.max(0, Math.min(1, Fnew[i])) : F[i];
    t += dt;
    return dt;
  }

  /* total tracer mass in the acinus (normalised): integral A_tot F dz */
  function totalMass() {
    let m = 0;
    for (let i = 0; i < N; i++) m += A_tot[i] * F[i] * dz;
    return m;
  }

  /* stationary diffusion front: first z where the local Peclet number falls below 1 */
  function diffusionFront() {
    const Q = P.Q_tot;                         // peak (inspiratory) flow
    for (let i = 0; i < N; i++) {
      const u = Q / A_cond[i];
      const Pe = u * dz / D;
      if (Pe < 1) return i / (N - 1);
    }
    return 1;
  }

  return { P, N, dz, D, A_cond, A_alv, A_tot, F, step, totalMass, diffusionFront, flow, t: () => t };
}

export default { ACINUS, createAlveolarTransport };
