/* Human Atlas — bronchial airflow resistance (educational only).

   Full 23-generation dichotomous Weibel bronchial tree (z = 0 trachea .. z = 22
   alveolar ducts, 2^z parallel airways per generation).  Lung-volume-dependent
   radius r_z(V_L) = r_z0 (V_L / V_FRC)^(1/3).  Per generation the pressure drop
   combines laminar Poiseuille, the Pedley bifurcation/entrance factor and Rohrer
   turbulent resistance:
     dP_z = R_lam,z Q_z max(1, (C_p/(4 sqrt 2)) sqrt(Re_z D_z/L_z))
            + K_turb,z rho_air Q_z |Q_z| / A_z^2
   with Q_z = Q_tot / 2^z.  Units: Pa, m, s, kg/m^3.
 */

export const AIRWAY = {
  rho_air: 1.14,          // kg/m^3 at 37 °C
  mu_air: 1.86e-5,        // Pa·s
  nGen: 23,
  Q_tot: 1.0 / 60000,     // m^3/s (1 L/s quiet breathing)
  V_L: 3.0e-3,            // m^3 lung volume (3 L)
  V_FRC: 2.5e-3,          // m^3 functional residual capacity
  C_p: 1.5,               // Pedley coefficient
  K_turb: 0.3,            // Rohrer turbulence coefficient (dimensionless)
  /* Weibel generation radii (m) and lengths (m), z = 0 trachea .. 22 alveolar duct */
  r0: [0.0090, 0.0060, 0.0041, 0.0030, 0.0022, 0.0018, 0.0015, 0.0013, 0.0011, 0.00095,
    0.00082, 0.00074, 0.00066, 0.00060, 0.00054, 0.00050, 0.00047, 0.00045, 0.00043,
    0.00041, 0.00040, 0.00039, 0.00038],
  L0: [0.120, 0.045, 0.020, 0.011, 0.0085, 0.006, 0.0055, 0.004, 0.0035, 0.0032,
    0.0030, 0.0027, 0.0025, 0.0023, 0.0022, 0.0021, 0.0020, 0.0019, 0.0018,
    0.0017, 0.0016, 0.0015, 0.0014],
};

export function createBronchialTree(opts = {}) {
  const P = Object.assign({}, AIRWAY, opts);
  const rho = opts.rho ?? P.rho_air;
  const scale = Math.cbrt(P.V_L / P.V_FRC);

  function generations() {
    const rows = [];
    for (let z = 0; z < P.nGen; z++) {
      const r = P.r0[z] * scale, L = P.L0[z];
      const A = Math.PI * r * r;
      const Q = P.Q_tot / Math.pow(2, z);
      const u = Q / A;
      const D = 2 * r;
      const Re = rho * u * D / P.mu_air;
      const R_lam = 8 * P.mu_air * L / (Math.PI * Math.pow(r, 4));
      const pedley = Math.max(1, (P.C_p / (4 * Math.SQRT2)) * Math.sqrt(Re * D / L));
      const lam = R_lam * Q * pedley;
      const turb = P.K_turb * rho * Q * Math.abs(Q) / (A * A);
      rows.push({ z, r, L, A, Q, u, D, Re, dP_lam: lam, dP_turb: turb, dP: lam + turb });
    }
    return rows;
  }

  function totalResistance() {
    const rows = generations();
    let dP = 0;
    for (const r of rows) dP += r.dP;
    return { dP, R: dP / P.Q_tot, rows };
  }

  /* fraction of the total resistance contributed by generations >= zMin */
  function resistanceFraction(zMin) {
    const rows = generations();
    let tot = 0, part = 0;
    for (const r of rows) { tot += r.dP; if (r.z >= zMin) part += r.dP; }
    return part / Math.max(tot, 1e-18);
  }

  function peakGeneration() {
    const rows = generations();
    let best = rows[0];
    for (const r of rows) if (r.dP > best.dP) best = r;
    return best.z;
  }

  return { P, rho, scale, generations, totalResistance, resistanceFraction, peakGeneration };
}

export default { AIRWAY, createBronchialTree };
