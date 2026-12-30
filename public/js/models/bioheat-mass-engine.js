/* Human Atlas — coupled heat and mass transfer in human tissue (educational only).

   Layered 1D depth profile (epidermis, dermis, subcutaneous fat, core muscle),
   N_z nodes, solved implicitly (backward Euler + Thomas tridiagonal solver) so
   the fine epidermal grid stays unconditionally stable.

   Pennes bioheat equation:
     rho c_p dT/dt = div(k grad T) + omega_b(T) rho_b c_b (T_a - T) + q_met(T) + q_ext
   with q_met(T) = q_met0 * 2^((T - T_core)/10) and a logistic cutaneous perfusion
   ramp omega_b(T).  Coupled O2 transport and a skin-surface boundary condition
   (convection + Stefan–Boltzmann radiation + latent evaporative cooling) close it.
 */

export const BIO = {
  Nz: 120, depth: 8.6e-3,          // m
  T_core: 310.15,                  // K (37.0 °C)
  T_amb: 297.15,                   // K (24 °C)
  RH: 0.45,
  h_c: 8.0,                        // W/(m^2 K) convective coefficient
  eps: 0.98, sigma_SB: 5.67e-8,    // radiation
  h_fg: 2.4e6, h_m: 2.0e-8,        // latent heat (J/kg), mass transfer coefficient (m/s)
  rho_b: 1050, c_b: 3600,          // blood
  T_a: 310.15,                     // arterial blood temperature K
  dt: 1.0,                         // s
  q_met0: 500,                     // W/m^3 basal metabolism (muscle)
};

/* Magnus–Tetens saturation vapour pressure (Pa) for T in K */
export const pSat = (T) => 611.2 * Math.exp(17.62 * (T - 273.15) / (243.12 + (T - 273.15)));

/* layers from the surface (z = 0) down to the core */
const LAYERS = [
  { name: 'epidermis', frac: 0.02, k: 0.21, rho: 1200, cp: 3600, wb: 0.0, qm: 0.0 },
  { name: 'dermis', frac: 0.18, k: 0.37, rho: 1100, cp: 3300, wb: 0.0012, qm: 200 },
  { name: 'fat', frac: 0.25, k: 0.16, rho: 1000, cp: 2300, wb: 0.0004, qm: 50 },
  { name: 'muscle', frac: 0.55, k: 0.50, rho: 1050, cp: 3800, wb: 0.0025, qm: 500 },
];

export function createBioheat(opts = {}) {
  const P = Object.assign({}, BIO, opts);
  const Nz = P.Nz;
  const dz = P.depth / (Nz - 1);

  const k = new Float32Array(Nz), rho = new Float32Array(Nz), cp = new Float32Array(Nz);
  const wb0 = new Float32Array(Nz), qm = new Float32Array(Nz);
  const layerIdx = new Uint8Array(Nz);

  let acc = 0, li = 0;
  for (let i = 0; i < Nz; i++) {
    const frac = i / (Nz - 1);
    while (li < LAYERS.length - 1 && frac > acc + LAYERS[li].frac) { acc += LAYERS[li].frac; li++; }
    const L = LAYERS[li];
    k[i] = L.k; rho[i] = L.rho; cp[i] = L.cp; wb0[i] = L.wb; qm[i] = L.qm; layerIdx[i] = li;
  }

  const T = new Float32Array(Nz).fill(P.T_core);
  const C_O2 = new Float32Array(Nz).fill(0.15);   // mM dissolved O2

  /* temperature-dependent perfusion: cutaneous vasodilation above ~33 °C */
  function perfusion(i, tempK) {
    const tc = tempK - 273.15;
    const dilation = 1 / (1 + Math.exp(-(tc - 33) / 2));
    return wb0[i] * (0.6 + 2.4 * dilation);
  }

  /* solve one implicit time step with a Thomas tridiagonal sweep */
  function step(dtRequested) {
    const dt = dtRequested ?? P.dt;
    const a = new Float64Array(Nz), b = new Float64Array(Nz), c = new Float64Array(Nz), d = new Float64Array(Nz);
    const Ts = T[0], Tamb = P.T_amb;

    /* surface heat loss and its linearised slope */
    const qConv = P.h_c * (Ts - Tamb);
    const qRad = P.eps * P.sigma_SB * (Math.pow(Ts, 4) - Math.pow(Tamb, 4));
    const qEvap = P.h_fg * P.h_m * Math.max(0, pSat(Ts) - P.RH * pSat(Tamb));
    const q0 = qConv + qRad + qEvap;
    const dqEvap = P.h_fg * P.h_m * (pSat(Ts + 0.05) - pSat(Ts - 0.05)) / 0.1;
    const hEff = P.h_c + 4 * P.eps * P.sigma_SB * Math.pow(Ts, 3) + dqEvap;

    for (let i = 0; i < Nz; i++) {
      const km = i > 0 ? 0.5 * (k[i] + k[i - 1]) : k[i];
      const kp = i < Nz - 1 ? 0.5 * (k[i] + k[i + 1]) : k[i];
      const perf = perfusion(i, T[i]) * P.rho_b * P.c_b;
      const qmet = qm[i] * Math.pow(2, (T[i] - P.T_core) / 10);

      if (i === 0) {
        /* finite-volume surface node: half cell, conduction in, surface loss out */
        const capV = rho[0] * cp[0] * dz / 2;
        a[0] = 0;
        b[0] = capV + dt * (kp / dz + hEff);
        c[0] = -dt * kp / dz;
        d[0] = capV * Ts - dt * q0 + dt * hEff * Ts + dt * (perf * P.T_a + qmet) * (dz / 2);
      } else if (i === Nz - 1) {
        a[i] = 0; b[i] = 1; c[i] = 0; d[i] = P.T_core;
      } else {
        const cap = rho[i] * cp[i] * dz / dt;
        a[i] = -km / dz;
        b[i] = cap + (km + kp) / dz + perf * dz;
        c[i] = -kp / dz;
        d[i] = cap * T[i] + perf * P.T_a * dz + qmet * dz;
      }
    }

    /* Thomas algorithm */
    for (let i = 1; i < Nz; i++) {
      const w = a[i] / b[i - 1];
      b[i] -= w * c[i - 1];
      d[i] -= w * d[i - 1];
    }
    const x = new Float64Array(Nz);
    x[Nz - 1] = d[Nz - 1] / b[Nz - 1];
    for (let i = Nz - 2; i >= 0; i--) x[i] = (d[i] - c[i] * x[i + 1]) / b[i];
    for (let i = 0; i < Nz; i++) T[i] = Number.isFinite(x[i]) ? Math.max(250, Math.min(330, x[i])) : T[i];

    /* dissolved O2: diffusion + capillary supply - Michaelis–Menten consumption */
    const DO2 = 2e-9, kCap = 0.02, MO2 = 0.01, Km = 0.02;
    const C2 = new Float32Array(Nz);
    for (let i = 1; i < Nz - 1; i++) {
      const lap = (C_O2[i - 1] - 2 * C_O2[i] + C_O2[i + 1]) / (dz * dz);
      const supply = kCap * (0.15 * Math.pow(1.05, (T[i] - P.T_core)) - C_O2[i]);
      const consume = MO2 * C_O2[i] / (Km + C_O2[i]);
      let nc = C_O2[i] + dt * (DO2 * lap + supply - consume);
      if (!Number.isFinite(nc)) nc = 0.15;
      C2[i] = Math.max(1e-9, nc);
    }
    C2[0] = C2[1]; C2[Nz - 1] = 0.15;
    C_O2.set(C2);
    return dt;
  }

  function runToSteady(seconds = 600) {
    const steps = Math.round(seconds / P.dt);
    for (let s = 0; s < steps; s++) step(P.dt);
    return { skin: T[0], core: T[Nz - 1] };
  }

  function skinC() { return T[0] - 273.15; }
  function coreC() { return T[Nz - 1] - 273.15; }
  function evaporation() {
    return P.h_fg * P.h_m * Math.max(0, pSat(T[0]) - P.RH * pSat(P.T_amb));
  }
  function CEM43(hours = 1) {
    /* cumulative equivalent minutes at 43 °C for the surface node */
    let s = 0;
    for (let i = 0; i < Nz; i++) s += Math.pow(2, (T[i] - 316.15)) * (hours * 60);
    return s / Nz;
  }

  return { T, C_O2, k, rho, cp, layerIdx, Nz, dz, step, runToSteady, skinC, coreC, evaporation, CEM43, P };
}

export default { BIO, pSat, createBioheat };
