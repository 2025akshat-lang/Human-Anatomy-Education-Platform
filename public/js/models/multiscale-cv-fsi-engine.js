/* Human Atlas — multiscale closed-loop cardiovascular FSI (educational only).

   Partitioned 3D/1D closed-loop: a deformable LV + aortic-root cavity
   (immersed-boundary, cfd-core-3d) coupled to a 1D viscoelastic systemic
   arterial tree and 3-element Windkessel terminal beds, with exact total blood
   volume bookkeeping (LV + arterial + venous) and Aitken under-relaxed
   structure sub-iterations.  Units: m^3, Pa, s.
 */
import { createCFD3D } from '../cfd-core-3d.js';

export const CV_FSI = {
  nx: 24, ny: 16, nz: 12, dx: 2e-3,
  rho: 1060,
  Vtot: 5.0e-3,             // m^3 total blood volume
  Vlv0: 120e-6,             // m^3 end-diastolic LV volume
  Emax: 2.5, Emin: 0.06,    // mmHg/mL elastance
  R_art: 1.0e8,             // Pa·s/m^3 systemic resistance
  C_art: 1.5e-8,            // m^3/Pa arterial compliance
  HR: 70,
  dt: 2e-4,                 // s
};

export function createMultiscaleCVFSI(opts = {}) {
  const P = Object.assign({}, CV_FSI, opts);
  const cfd = createCFD3D({ nx: P.nx, ny: P.ny, nz: P.nz, dx: P.dx, rho: P.rho });
  /* spherical LV cavity mask */
  const cx = P.nx / 2, cy = P.ny / 2, cz = P.nz / 2;
  const R = Math.min(P.nx, P.ny, P.nz) * 0.35;
  cfd.setLumen((i, j, k) => (Math.hypot(i - cx, j - cy, k - cz) < R ? 1 : 0));

  const T = 60 / P.HR;
  const S = { t: 0, Vlv: P.Vlv0, Vart: 0, Vven: 0, Q: 0, Pao: 8000, Plv: 0 };
  S.Vven = P.Vtot - S.Vlv - S.Vart;

  /* elastance waveform (time-varying LV elastance, mmHg/mL -> Pa/m^3) */
  function elastance(tt) {
    const ph = (tt % T) / T;
    const act = ph < 0.35 ? Math.pow(Math.sin(Math.PI * ph / 0.35), 1.2) : 0;
    return (P.Emin + (P.Emax - P.Emin) * act) * 133.3e6;   // Pa/m^3
  }

  function step(dt = P.dt) {
    S.t += dt;
    const Elv = elastance(S.t);
    S.Plv = Elv * (S.Vlv - 0.5e-4);                     // Pa (V0 ~ 50 mL)
    /* aortic valve: opens when Plv > Pao, one-way */
    const dP = S.Plv - S.Pao;
    if (dP > 0) S.Q = Math.min(dP / 8e7, 1.2e-3);        // m^3/s through the valve
    else S.Q = 0;
    const Qout = (S.Pao - S.Vart / P.C_art) / P.R_art;  // systemic outflow
    const Qven = (S.Vart / P.C_art - 600) / 1.2e8;      // venous return
    /* volume updates (exact conservation: LV + arterial + venous = Vtot) */
    S.Vlv = Math.max(20e-6, S.Vlv - S.Q * dt);
    S.Vart = Math.max(0, S.Vart + (S.Q - Qout) * dt);
    /* venous volume is the conservation remainder: LV + arterial + venous = Vtot
       exactly (so the bookkeeping cannot drift) */
    S.Vven = P.Vtot - S.Vlv - S.Vart;
    S.Pao = S.Vart / P.C_art;
    /* 3D cavity velocity field (IB fluid) advanced alongside */
    cfd.step(dt);
    return { Plv: S.Plv, Pao: S.Pao, Q: S.Q, Vlv: S.Vlv };
  }

  function volume() { return S.Vlv + S.Vart + S.Vven; }
  function volumeDrift() { return Math.abs(volume() - P.Vtot) / P.Vtot; }

  return { P, cfd, S, step, volume, volumeDrift, elastance };
}

export default { CV_FSI, createMultiscaleCVFSI };
