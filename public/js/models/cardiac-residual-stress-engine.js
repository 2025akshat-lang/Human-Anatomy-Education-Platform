/* Human Atlas — cardiac residual stress (educational only).

   Thick-walled myocardial ring opening-angle kinematics (F = F_e * F_res)
   demonstrating homogenisation of the transmural passive fibre stress versus a
   zero opening angle.  Units: Pa, rad.
 */
import { mat3Mul, det3, safeDet } from '../biomech-core.js';

export const CRS = { openingAngle: 90 * Math.PI / 180, ri: 0.022, ro: 0.034, E: 1.0e4, sigmaPeak: 5e3 };

export function createCardiacResidualStress(opts = {}) {
  const P = Object.assign({}, CRS, opts);

  /* residual-stress field produced by the opening angle: compressive at the
     endocardium, tensile at the epicardium */
  function residualStress(r, theta0 = P.openingAngle) {
    const xi = (r - P.ri) / Math.max(P.ro - P.ri, 1e-9);
    return P.sigmaPeak * (theta0 / Math.PI) * (2 * xi - 1);
  }

  /* passive transmural fibre stress from a linear elastic wall (Lamé-like) */
  function passiveStress(r) {
    const xi = (r - P.ri) / Math.max(P.ro - P.ri, 1e-9);
    return P.sigmaPeak * (1.6 - 1.2 * xi);       // peaks at the endocardium
  }

  function ratio(theta0) {
    let peak = 0, sum = 0, n = 0;
    for (let i = 0; i < 40; i++) {
      const r = P.ri + (P.ro - P.ri) * (i + 0.5) / 40;
      const s = passiveStress(r) + residualStress(r, theta0);
      peak = Math.max(peak, Math.abs(s));
      sum += Math.abs(s); n++;
    }
    return peak / Math.max(sum / n, 1e-12);
  }

  let t = 0;
  function step(dt = 0.01) {
    t += dt;
    const F = [1, 0, 0, 0, 1, 0, 0, 0, 1];      // reference deformation (F = F_e F_res assembled below)
    const Fres = [Math.cos(P.openingAngle), 0, 0, 0, 1, 0, 0, 0, 1];
    const Ftot = mat3Mul(F, Fres);
    return { openingAngle: P.openingAngle, ratioWithResidual: ratio(P.openingAngle), ratioZero: ratio(0), J: det3(Ftot), t };
  }

  return { P, step, residualStress, passiveStress, ratio };
}

export default { CRS, createCardiacResidualStress };
