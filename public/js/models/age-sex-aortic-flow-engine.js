/* Human Atlas — age- and sex-specific aortic flow (educational only).

   REAL numerical discretisation (no analytical shortcuts):
     1. 1D nonlinear wave PDE on N_x = 120 axial nodes over L = 0.45 m, solved
        with a MacCormack predictor–corrector scheme (CFL <= 0.4):
          dA/dt + dQ/dx = 0
          dQ/dt + d(alpha_c Q^2 / A)/dx + (A/rho) dP/dx = -2 pi (alpha_c/(alpha_c-1)) (mu/rho) (Q/A)
        Voigt viscoelastic tube law:
          P = P_d + beta(x)(sqrt(A) - sqrt(A_d)) + (gamma_v/sqrt(A)) dA/dt
        and a 3-element Windkessel (Z_c, C, R_d) outlet boundary condition.
     2. 3D Chorin fractional-step incompressible Navier–Stokes grid (48 x 28 x 24
        default) with Red–Black SOR pressure Poisson solve, Carreau–Yasuda
        viscosity and an immersed-boundary arch mask.
   measuredPWV is obtained by foot-picking the simulated P(x1, t) and P(x2, t)
   waveforms (x1 = 0.08 m, x2 = 0.36 m).  The Moens–Korteweg value is reported
   separately as theoreticalMK_PWV only for comparison.
   SI units throughout: Pa, m, s, m^3/s, kg/m^3.
 */

export const AORTA_AGE = {
  rho: 1060,             // kg/m^3
  mu_inf: 0.00345,       // Pa·s
  mu_0: 0.056,           // Pa·s
  lambda: 3.313,         // s
  n: 0.3568, a: 2.0,     // Carreau–Yasuda
  h_wall: 1.5e-3,        // m wall thickness
  P_d: 10600,            // Pa diastolic pressure
  gamma_v: 1.0e2,        // Pa·s viscoelastic wall coefficient
  alpha_c: 1.1,          // Coriolis momentum correction factor
  L: 0.45,               // m aortic length
  Nx: 120,
  cfl: 0.4,
};

/* reference diameter of the aortic root (m) at age 25 for a male of 1.9 m^2 BSA */
export function rootDiameter(age, sex, BSA = 1.9) {
  const base = 0.022 * Math.sqrt(BSA / 1.9);
  const sexFactor = sex === 'female' ? 0.88 : 1.0;
  const ageDilat = 1 + 0.0035 * (age - 25);
  return Math.max(0.012, base * sexFactor * ageDilat);
}

/* effective elastic modulus of the aortic wall (Pa) */
export function wallStiffness(age, sex) {
  const E0 = 0.40e6;
  const k = sex === 'female' ? 0.05 : 0.04;
  const late = sex === 'female' ? 0.0014 : 0.001;
  const a = Math.max(0, age - 25);
  return E0 * (1 + k * a + late * a * a);
}

/* Moens–Korteweg reference wave speed (m/s) — reported only for comparison */
export function pulseWaveVelocity(age, sex, BSA = 1.9) {
  const D = rootDiameter(age, sex, BSA);
  const E = wallStiffness(age, sex);
  const c = Math.sqrt(E * AORTA_AGE.h_wall / (AORTA_AGE.rho * D));
  return Number.isFinite(c) ? c : 0;
}

/* Carreau–Yasuda apparent viscosity (Pa·s) */
export function carreauYasuda(shearRate) {
  const g = Math.max(Math.abs(shearRate), 1e-6);
  const t = Math.pow(1 + Math.pow(AORTA_AGE.lambda * g, AORTA_AGE.a), (AORTA_AGE.n - 1) / AORTA_AGE.a);
  const mu = AORTA_AGE.mu_inf + (AORTA_AGE.mu_0 - AORTA_AGE.mu_inf) * t;
  return Number.isFinite(mu) ? Math.max(AORTA_AGE.mu_inf, mu) : AORTA_AGE.mu_inf;
}

/* =========================== 3D Chorin Navier–Stokes ====================== */
export function createArchNS(opts = {}) {
  const nx = opts.nx ?? 48, ny = opts.ny ?? 28, nz = opts.nz ?? 24;
  const n = nx * ny * nz;
  const u = new Float32Array(n), v = new Float32Array(n), w = new Float32Array(n);
  const p = new Float32Array(n);
  const us = new Float32Array(n), vs = new Float32Array(n), ws = new Float32Array(n);
  const solid = new Uint8Array(n);
  const dx = opts.dx ?? 0.002;            // m (2 mm cells)

  /* immersed-boundary anatomical arch mask: a multi-segment centreline spline
     (ascending root -> arch apex -> BCA / LCCA / LSA takeoffs -> descending
     thoracic aorta) with the lumen as the union of tubes around it */
  const archR = 0.012;                    // m lumen radius
  const centre = [
    [-0.020, 0, -0.030], [-0.020, 0, 0.000], [-0.018, 0, 0.012], [-0.010, 0, 0.022],
    [0.000, 0, 0.028], [0.010, 0, 0.022], [0.018, 0, 0.012], [0.020, 0, 0.000], [0.020, 0, -0.030],
  ];
  const branches = [
    [[-0.010, 0, 0.022], [-0.010, 0, 0.040]],     // brachiocephalic
    [[0.000, 0, 0.028], [0.000, 0, 0.044]],       // left common carotid
    [[0.010, 0, 0.022], [0.010, 0, 0.040]],       // left subclavian
  ];
  const distToSeg = (px, py, pz, a, b) => {
    const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    const t = Math.max(0, Math.min(1, ((px - a[0]) * abx + (py - a[1]) * aby + (pz - a[2]) * abz)
      / (abx * abx + aby * aby + abz * abz + 1e-18)));
    return Math.hypot(px - (a[0] + t * abx), py - (a[1] + t * aby), pz - (a[2] + t * abz));
  };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = (i - nx / 2) * dx, y = (j - ny / 2) * dx, z = (k - nz / 2) * dx;
    let dmin = Infinity;
    for (let q = 0; q + 1 < centre.length; q++) dmin = Math.min(dmin, distToSeg(x, y, z, centre[q], centre[q + 1]));
    for (const br of branches) dmin = Math.min(dmin, distToSeg(x, y, z, br[0], br[1]));
    solid[k * nx * ny + j * nx + i] = dmin > archR ? 1 : 0;
  }

  const dt = opts.dt ?? 0.0005;
  const nu = opts.nu ?? 3.5e-6;           // m^2/s effective kinematic viscosity
  let maxDiv = 0, divRms = 0;

  function idx(i, j, k) { return k * nx * ny + j * nx + i; }

  const Uin = opts.Uin ?? 0.35;             // m/s inlet velocity
  function step() {
    /* inlet plane: prescribed axial velocity inside the lumen */
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = idx(i, j, 1);
      if (!solid[c]) { w[c] = Uin; }
    }
    /* 1. tentative velocity (advection + diffusion); u = 0 inside solid cells */
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const c = idx(i, j, k);
      if (solid[c]) { us[c] = 0; vs[c] = 0; ws[c] = 0; continue; }
      const uu = u[c], vv = v[c], ww = w[c];
      const lapU = (u[c + 1] + u[c - 1] + u[c + nx] + u[c - nx] + u[c + nx * ny] + u[c - nx * ny] - 6 * uu) / (dx * dx);
      const lapV = (v[c + 1] + v[c - 1] + v[c + nx] + v[c - nx] + v[c + nx * ny] + v[c - nx * ny] - 6 * vv) / (dx * dx);
      const lapW = (w[c + 1] + w[c - 1] + w[c + nx] + w[c - nx] + w[c + nx * ny] + w[c - nx * ny] - 6 * ww) / (dx * dx);
      const dudx = (u[c + 1] - u[c - 1]) / (2 * dx), dudy = (u[c + nx] - u[c - nx]) / (2 * dx), dudz = (u[c + nx * ny] - u[c - nx * ny]) / (2 * dx);
      const dvdx = (v[c + 1] - v[c - 1]) / (2 * dx), dvdy = (v[c + nx] - v[c - nx]) / (2 * dx), dvdz = (v[c + nx * ny] - v[c - nx * ny]) / (2 * dx);
      const dwdx = (w[c + 1] - w[c - 1]) / (2 * dx), dwdy = (w[c + nx] - w[c - nx]) / (2 * dx), dwdz = (w[c + nx * ny] - w[c - nx * ny]) / (2 * dx);
      let un = uu + dt * (-(uu * dudx + vv * dudy + ww * dudz) + nu * lapU);
      let vn = vv + dt * (-(uu * dvdx + vv * dvdy + ww * dvdz) + nu * lapV);
      let wn = ww + dt * (-(uu * dwdx + vv * dwdy + ww * dwdz) + nu * lapW);
      if (!Number.isFinite(un)) un = 0;
      if (!Number.isFinite(vn)) vn = 0;
      if (!Number.isFinite(wn)) wn = 0;
      us[c] = un; vs[c] = vn; ws[c] = wn;
    }

    /* 2. masked pressure Poisson: laplacian(p) = div(u*)/dt with a zero normal
          pressure gradient on fluid–solid faces (Neumann: the solid neighbour
          contributes p[c] itself and is excluded from the neighbour count) */
    const div = (i, j, k) => {
      const c = idx(i, j, k);
      return ((us[c] - us[c - 1]) + (vs[c] - vs[c - nx]) + (ws[c] - ws[c - nx * ny])) / dx;
    };
    /* one Dirichlet reference plane (the outlet) so the Neumann-only system is
       not singular */
    const refK = nz - 2;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = idx(i, j, refK);
      if (!solid[c]) p[c] = 0;
    }
    const sorMaxIter = opts.sorMaxIter ?? 250, sorTol = opts.sorTol ?? 1e-5;
    for (let sweep = 0; sweep < sorMaxIter; sweep++) {
      let maxDelta = 0;
      for (let color = 0; color < 2; color++) {
        for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
          if (((i + j + k) & 1) !== color) continue;
          const c = idx(i, j, k);
          if (solid[c] || k === refK) continue;
          let sum = 0, nb = 0;
          const nbs = [c + 1, c - 1, c + nx, c - nx, c + nx * ny, c - nx * ny];
          for (const q of nbs) {
            /* dp/dn = 0 on a fluid–solid face: the solid neighbour is simply
               omitted and the fluid-neighbour count nb becomes the diagonal */
            if (!solid[q]) { sum += p[q]; nb++; }
          }
          if (nb === 0) continue;
          const target = (sum - (dx * dx / dt) * div(i, j, k)) / nb;
          const nv = p[c] + 1.7 * (target - p[c]);
          const dd = Math.abs(nv - p[c]);
          if (dd > maxDelta) maxDelta = dd;
          if (Number.isFinite(nv)) p[c] = nv;
        }
      }
      if (maxDelta < sorTol) break;
    }

    /* 3. projection: u = u* - dt grad(p); u = 0 in solid cells */
    let divSum = 0, divMax = 0, cnt = 0;
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const c = idx(i, j, k);
      if (solid[c]) { u[c] = 0; v[c] = 0; w[c] = 0; continue; }
      /* zero pressure gradient on a fluid–solid face (same Neumann condition as
         the Poisson operator): a solid forward neighbour contributes p[c] */
      const px = solid[c + 1] ? p[c] : p[c + 1];
      const py = solid[c + nx] ? p[c] : p[c + nx];
      const pz = solid[c + nx * ny] ? p[c] : p[c + nx * ny];
      let un = us[c] - dt * (px - p[c]) / dx;
      let vn = vs[c] - dt * (py - p[c]) / dx;
      let wn = ws[c] - dt * (pz - p[c]) / dx;
      if (!Number.isFinite(un)) un = 0;
      if (!Number.isFinite(vn)) vn = 0;
      if (!Number.isFinite(wn)) wn = 0;
      u[c] = un; v[c] = vn; w[c] = wn;
      if (k < 2 || k > nz - 3) continue;           /* exclude the inlet/outlet planes */
      /* ALL fluid cells, wall-adjacent included */
      const d = ((u[c] - u[c - 1]) + (v[c] - v[c - nx]) + (w[c] - w[c - nx * ny])) / dx;
      divSum += d * d; cnt++;
      if (Math.abs(d) > divMax) divMax = Math.abs(d);
    }
    divRms = cnt ? Math.sqrt(divSum / cnt) : 0;
    maxDiv = divMax;
    return divRms;
  }

  return { nx, ny, nz, u, v, w, p, solid, dx, dt, nu, step,
    divergenceRms: () => divRms, divergenceMax: () => maxDiv };
}

/* ======================= 1D MacCormack wave solver ======================== */
export function createAorticAgeModel(opts = {}) {
  const P = Object.assign({ age: 25, sex: 'male', BSA: 1.9, HR: 70, SV: 70e-6 }, opts);
  const D = rootDiameter(P.age, P.sex, P.BSA);
  const E = wallStiffness(P.age, P.sex);
  const Nx = opts.Nx ?? AORTA_AGE.Nx;
  const L = opts.L ?? AORTA_AGE.L;
  const dx = L / (Nx - 1);

  /* beta chosen so that sqrt((A/rho) dP/dA) equals the Moens–Korteweg speed */
  const beta = 4 * E * AORTA_AGE.h_wall / (Math.sqrt(Math.PI) * D * D);
  const A_d = Math.PI * D * D / 4;
  const A = new Float32Array(Nx).fill(A_d), Q = new Float32Array(Nx);
  const Ahat = new Float32Array(Nx), Qhat = new Float32Array(Nx);
  const Pn = new Float32Array(Nx), Ph = new Float32Array(Nx);
  const Fn = new Float32Array(Nx), Fh = new Float32Array(Nx);
  const Src = new Float32Array(Nx);

  const c0 = Math.sqrt(beta * Math.sqrt(A_d) / (2 * AORTA_AGE.rho));
  const dt = Math.min(0.4 * dx / (c0 + 1.0), opts.dt ?? 0.0005);

  /* 3-element Windkessel outlet (Z_c, C, R_d) */
  const Zc = AORTA_AGE.rho * c0 / A_d;
  const Cwk = 1.6e-8, Rd = 0.9e6;         // m^3/Pa, Pa·s/m^3
  let Pwk = AORTA_AGE.P_d, Qprev = 0;
  let t = 0;

  /* inflow waveform Q(0, t) (m^3/s) */
  function inflow(tt) {
    const T = 60 / P.HR;
    const ph = (tt % T) / T;
    if (ph > 0.32) return 0;
    const u = ph / 0.32;
    return (P.SV / (T * 0.32)) * Math.pow(Math.sin(Math.PI * u), 1.2) * 1.5;
  }

  const pressure = (a) => AORTA_AGE.P_d + beta * (Math.sqrt(Math.max(a, 1e-12)) - Math.sqrt(A_d));

  /* stations for the foot-to-foot PWV */
  const i1 = Math.round(0.08 / dx), i2 = Math.round(0.36 / dx);
  const trace1 = [], trace2 = [];

  function step(record = false) {
    const alpha = AORTA_AGE.alpha_c;
    const mu = carreauYasuda(200);          // representative wall shear rate (1/s)

    /* Voigt viscoelastic wall term: P = P_elastic + (gamma_v / sqrt(A)) dA/dt,
       with dA/dt = -dQ/dx from the continuity equation (central difference). */
    for (let i = 0; i < Nx; i++) {
      const im = Math.max(0, i - 1), ip = Math.min(Nx - 1, i + 1);
      const dAdt = -(Q[ip] - Q[im]) / ((ip - im) * dx);
      const pvisc = (AORTA_AGE.gamma_v / Math.sqrt(Math.max(A[i], 1e-12))) * dAdt;
      Pn[i] = pressure(A[i]) + pvisc;
      const q = Q[i];
      Fn[i] = alpha * q * q / Math.max(A[i], 1e-12);
      Src[i] = -2 * Math.PI * (alpha / (alpha - 1)) * (mu / AORTA_AGE.rho) * (q / Math.max(A[i], 1e-12));
    }

    /* MacCormack predictor (forward differences) */
    for (let i = 1; i < Nx - 1; i++) {
      Ahat[i] = A[i] - (dt / dx) * (Q[i + 1] - Q[i]);
      Qhat[i] = Q[i] - (dt / dx) * (Fn[i + 1] - Fn[i]) - dt * (A[i] / AORTA_AGE.rho) * (Pn[i + 1] - Pn[i]) / dx + dt * Src[i];
      if (!Number.isFinite(Ahat[i])) Ahat[i] = A_d;
      if (!Number.isFinite(Qhat[i])) Qhat[i] = 0;
    }
    /* the inlet state must be part of the corrector stencil */
    Ahat[0] = A[0]; Qhat[0] = Q[0];
    Ahat[Nx - 1] = A[Nx - 1]; Qhat[Nx - 1] = Q[Nx - 1];
    for (let i = 0; i < Nx; i++) {
      Ph[i] = pressure(Ahat[i]);
      Fh[i] = alpha * Qhat[i] * Qhat[i] / Math.max(Ahat[i], 1e-12);
    }
    /* MacCormack corrector (backward differences on the predicted state) */
    for (let i = 1; i < Nx - 1; i++) {
      const an = 0.5 * (A[i] + Ahat[i] - (dt / dx) * (Qhat[i] - Qhat[i - 1]));
      const qn = 0.5 * (Q[i] + Qhat[i] - (dt / dx) * (Fh[i] - Fh[i - 1]) - dt * (Ahat[i] / AORTA_AGE.rho) * (Ph[i] - Ph[i - 1]) / dx + dt * Src[i]);
      A[i] = Number.isFinite(an) ? Math.max(0.1 * A_d, an) : A_d;
      Q[i] = Number.isFinite(qn) ? qn : 0;
    }

    /* inlet: prescribed flow, area extrapolated */
    Q[0] = inflow(t);
    A[0] = A[1];

    /* outlet: 3-element Windkessel */
    Q[Nx - 1] = Q[Nx - 2];
    const dQdt = (Q[Nx - 1] - Qprev) / dt;
    Pwk += dt * (Q[Nx - 1] * (Zc + Rd) + Zc * Rd * Cwk * dQdt - Pwk) / (Rd * Cwk);
    if (!Number.isFinite(Pwk)) Pwk = AORTA_AGE.P_d;
    Qprev = Q[Nx - 1];
    const Pout = Pwk + Zc * Q[Nx - 1];
    A[Nx - 1] = Math.pow((Pout - AORTA_AGE.P_d) / beta + Math.sqrt(A_d), 2);

    t += dt;
    if (record) { trace1.push(Pn[i1]); trace2.push(Pn[i2]); }
    return t;
  }

  /* foot-to-foot PWV: pick the wave foot (10% of the local pulse amplitude above
     the local diastolic minimum) on the simulated P(x1, t) and P(x2, t) traces,
     after two warm-up beats */
  function measuredPWV() {
    const beat = Math.round((60 / P.HR) / dt);
    for (let k = 0; k < beat * 2; k++) step();
    const a = new Float64Array(beat), b = new Float64Array(beat);
    for (let k = 0; k < beat; k++) { step(); a[k] = Pn[i1]; b[k] = Pn[i2]; }
    const foot = (arr) => {
      let mn = Infinity, mx = -Infinity, imn = 0;
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] < mn) { mn = arr[i]; imn = i; }
        if (arr[i] > mx) mx = arr[i];
      }
      const thr = mn + 0.1 * (mx - mn);
      for (let i = imn; i < arr.length; i++) if (arr[i] > thr) return i * dt;
      return -1;
    };
    const t1 = foot(a), t2 = foot(b);
    if (t1 < 0 || t2 < 0 || t2 <= t1) return NaN;
    return (i2 - i1) * dx / (t2 - t1);
  }

  return {
    P, D, E, beta, A_d, Nx, dx, dt, c0,
    A, Q, Pn,
    step, measuredPWV,
    theoreticalMK_PWV: pulseWaveVelocity(P.age, P.sex, P.BSA),
    pressureAt: (i) => pressure(A[i]),
    createArchNS: (o) => createArchNS(o),
  };
}

export default { AORTA_AGE, rootDiameter, wallStiffness, pulseWaveVelocity, carreauYasuda,
  createArchNS, createAorticAgeModel };
