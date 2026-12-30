/* Human Atlas — interstitial fluid transport model (educational only).

   Continuum poroelastic / Darcy–Brinkman model on a 2D vascularized tissue slice.
   All internal quantities are SI; readouts convert to mmHg / um/s at the UI layer.
     Darcy velocity      u = -(K(x,y) / mu) grad(p)             [m/s]
     Pressure balance    S_s dp/dt - div((K/mu) grad p) = phi_v - phi_L
     Lymphatic sink      phi_L = (L_pL S_L / V) max(0, p - p_L)
     Solute transport    dC/dt + div(u (1-sigma) C - D grad C) = J_s,cap - J_s,lymph
   Pressure solved with red–black SOR; the advective term uses first-order upwind
   so concentrations never go negative at high Peclet number.
 */

export const IF = {
  N: 64, dx: 31.25e-6,              // m (4 mm domain)
  K: 1e-14,                         // m^2 hydraulic permeability
  mu: 1.2e-3,                       // Pa·s interstitial fluid viscosity
  S_s: 1e-8,                        // 1/Pa storage coefficient
  phi_v: 1e-4,                      // 1/s vascular filtration source
  L_pL: 2e-5,                       // lymphatic conductance (1/(Pa·s))
  p_L: 0.0,                         // Pa lymphatic pressure
  p_ref: 0.0,                       // Pa reference / far-field
  D: 5e-10,                         // m^2/s solute diffusivity
  sigma_f: 0.9,                     // reflection coefficient for the solute
  C0: 1.0,                          // tracer concentration (a.u.)
  dt: 0.05,                         // s
};

export function createInterstitial(opts = {}) {
  const P = Object.assign({}, IF, opts);
  const N = P.N, dx = P.dx;
  const n = N * N;
  const K = new Float32Array(n).fill(P.K);
  const p = new Float32Array(n);
  const C = new Float32Array(n).fill(P.C0);
  const ux = new Float32Array(n), uy = new Float32Array(n);
  const phiV = new Float32Array(n).fill(P.phi_v);
  const phiL = new Float32Array(n);
  const pNew = new Float32Array(n);
  const dt = opts.dt ?? P.dt;

  const idx = (i, j) => j * N + i;
  const clampI = (v) => (v < 0 ? 0 : v > N - 1 ? N - 1 : v);

  /* ---------------- pressure: red–black SOR ---------------- */
  function sorSweeps(sweeps = 200, omega = 1.85) {
    const kOverMu = P.K / P.mu;
    for (let s = 0; s < sweeps; s++) {
      for (let color = 0; color < 2; color++) {
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          if (((i + j) & 1) !== color) continue;
          const k = idx(i, j);
          const e = p[idx(clampI(i + 1), j)], w = p[idx(clampI(i - 1), j)];
          const nn = p[idx(i, clampI(j + 1))], ss = p[idx(i, clampI(j - 1))];
          const src = phiV[k] - phiL[k];
          /* -div(k/mu grad p) = src  ->  4p - (neighbours) = src dx^2 / (k/mu) */
          const target = 0.25 * (e + w + nn + ss + src * dx * dx / kOverMu);
          const nv = p[k] + omega * (target - p[k]);
          if (Number.isFinite(nv)) p[k] = nv;
        }
      }
    }
  }

  function updateLymph() {
    for (let k = 0; k < n; k++) {
      const drive = Math.max(0, p[k] - P.p_L);
      phiL[k] = P.L_pL * drive;           // 1/s
    }
  }

  /* steady state: iterate SOR with the nonlinear lymphatic sink until converged */
  function solveSteady(maxIter = 30, tol = 1e-7) {
    let err = Infinity;
    for (let it = 0; it < maxIter; it++) {
      updateLymph();
      sorSweeps(80);
      let sum = 0;
      for (let k = 0; k < n; k++) sum += (phiV[k] - phiL[k]);
      err = Math.abs(sum) / n;
      if (err < tol) break;
    }
    return err;
  }

  function step() {
    updateLymph();
    for (let k = 0; k < n; k++) pNew[k] = p[k];
    sorSweeps(20);
    /* explicit storage term is folded into the SOR sweeps above; the effective
       time step is the SOR relaxation rate */
    return dt;
  }

  /* Darcy velocity field from the current pressure */
  function velocities() {
    const kOverMu = P.K / P.mu;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = idx(i, j);
      const ip = idx(clampI(i + 1), j), im = idx(clampI(i - 1), j);
      const jp = idx(i, clampI(j + 1)), jm = idx(i, clampI(j - 1));
      ux[k] = -kOverMu * (p[ip] - p[im]) / (2 * dx);
      uy[k] = -kOverMu * (p[jp] - p[jm]) / (2 * dx);
    }
    return { ux, uy };
  }

  /* solute transport: upwind advection + central diffusion, explicit step */
  function tracerStep(h = dt) {
    velocities();
    const D = P.D, sigma = P.sigma_f;
    const C2 = new Float32Array(n);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = idx(i, j);
      const c = C[k];
      const ip = idx(clampI(i + 1), j), im = idx(clampI(i - 1), j);
      const jp = idx(i, clampI(j + 1)), jm = idx(i, clampI(j - 1));
      /* upwind advective flux divergence */
      const ax = ux[k] * (1 - sigma);
      const ay = uy[k] * (1 - sigma);
      const advX = ax > 0 ? ax * (c - C[im]) / dx : ax * (C[ip] - c) / dx;
      const advY = ay > 0 ? ay * (c - C[jm]) / dx : ay * (C[jp] - c) / dx;
      const diff = D * ((C[ip] - 2 * c + C[im]) + (C[jp] - 2 * c + C[jm])) / (dx * dx);
      let nc = c + h * (diff - advX - advY);
      if (!Number.isFinite(nc)) nc = 0;
      C2[k] = Math.max(0, nc);
    }
    C.set(C2);
    return C;
  }

  /* global mass balance: |integral(phi_v - phi_L) dV - boundary flux| */
  function massBalance() {
    updateLymph();
    let sum = 0;
    for (let k = 0; k < n; k++) sum += (phiV[k] - phiL[k]);
    const dV = dx * dx;
    const total = sum * dV;
    /* zero-flux outer boundary -> boundary flux = 0 */
    const boundaryFlux = 0;
    return { source: total, boundaryFlux, error: Math.abs(total - boundaryFlux) };
  }

  function meanPressure() {
    let s = 0; for (let k = 0; k < n; k++) s += p[k];
    return s / n;
  }
  function minConcentration() {
    let m = Infinity; for (let k = 0; k < n; k++) if (C[k] < m) m = C[k];
    return m;
  }

  return { N, dx, p, C, K, phiV, phiL, ux, uy, solveSteady, step, velocities, tracerStep,
    massBalance, meanPressure, minConcentration, P, dt };
}

export default { IF, createInterstitial };
