/* Human Atlas — muscle fibre deformation (educational only).

   Nearly incompressible transversely isotropic 3D muscle fascicle block
   (det(F) = 1) illustrating constant-volume radial bulging and fibre-angle
   rotation during longitudinal shortening.  Units: dimensionless, deg.
 */
import { det3, neoHookean } from '../biomech-core.js';

export const FIBRE = { stretch: 0.8, fibreAngle0: 20, mu: 5e3, kappa: 1e5 };

export function createFibreDeformation(opts = {}) {
  const P = Object.assign({}, FIBRE, opts);

  function deformation(lambda = P.stretch) {
    /* isochoric uniaxial stretch with symmetric radial bulging: lambda_r = 1/sqrt(lambda) */
    const lr = 1 / Math.sqrt(Math.max(lambda, 1e-6));
    const F = [lambda, 0, 0, 0, lr, 0, 0, 0, lr];
    const J = det3(F);
    const nh = neoHookean(F, P.mu, P.kappa);
    /* fibre angle rotates with the deformation (penate architecture) */
    const angle = Math.atan(Math.tan(P.fibreAngle0 * Math.PI / 180) * lambda / lr) * 180 / Math.PI;
    return { F, J, lambda, radialStretch: lr, fibreAngle: angle, W: nh.W, sigma: nh.sigma };
  }

  function sweep() {
    const out = [];
    for (let l = 0.7; l <= 1.05; l += 0.05) out.push(deformation(l));
    return out;
  }

  return { P, deformation, sweep };
}

export default { FIBRE, createFibreDeformation };
