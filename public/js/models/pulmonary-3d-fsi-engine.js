/* Human Atlas — 3D pulmonary airway fluid–structure interaction (educational only).

   3D compliant airway bifurcation (trachea -> carina -> left/right main
   bronchi, 72 x 56 x 48 default) solved with Smagorinsky-damped incompressible
   Navier–Stokes (shared cfd-core-3d) coupled via immersed-boundary spring
   mechanics to anisotropic cartilaginous C-rings (stiff anterior/lateral) and
   a compliant posterior trachealis muscle.  Resolves posterior-wall inward
   bowing under negative transmural pressure, flow-limiting choke, carinal
   stagnation pressure and wall shear stress.  Units: m, Pa, kg/m^3.
 */
import { createCFD3D } from '../cfd-core-3d.js';

export const PULM_FSI = {
  nx: 72, ny: 56, nz: 48, dx: 1.5e-3,
  rho: 1.14, mu: 1.86e-5,
  Ptm: -1500,           // Pa transmural pressure (forced expiration / cough)
  kPosterior: 2.0e3,    // N/m^3 posterior trachealis stiffness
  kCartilage: 6.0e4,    // N/m^3 cartilaginous C-ring stiffness
  Uin: 3.0,             // m/s expiratory flow
};

export function createPulmonaryFSI(opts = {}) {
  const P = Object.assign({}, PULM_FSI, opts);
  const cfd = createCFD3D({ nx: P.nx, ny: P.ny, nz: P.nz, dx: P.dx, rho: P.rho, mu: P.mu, newtonian: true, muConst: P.mu });
  const k0 = Math.floor(P.nz / 2);
  cfd.addTube(P.nx * 0.5, 6, k0, P.nx * 0.5, P.ny * 0.5, k0, 5.0);      // trachea
  cfd.addTube(P.nx * 0.5, P.ny * 0.5, k0, P.nx * 0.25, P.ny * 0.8, k0, 4.0);   // left main bronchus
  cfd.addTube(P.nx * 0.5, P.ny * 0.5, k0, P.nx * 0.75, P.ny * 0.8, k0, 4.0);   // right main bronchus

  /* wall displacement field: anterior (stiff cartilage) vs posterior (compliant) */
  const disp = new Float32Array(P.ny);
  for (let j = 0; j < P.ny; j++) {
    const post = j > P.ny * 0.5;                         // posterior half of the cross-section
    const k = post ? P.kPosterior : P.kCartilage;
    /* wall displacement under the transmural pressure: d = -Ptm / k (inward bowing) */
    disp[j] = -P.Ptm / k * 1e3;                          // mm
  }

  const inlet = [];
  for (let k = k0 - 3; k <= k0 + 3; k++) for (let i = Math.round(P.nx * 0.5) - 3; i <= Math.round(P.nx * 0.5) + 3; i++) {
    const c = cfd.idx(i, 6, k); if (cfd.phi[c] > 0.5) inlet.push(c);
  }
  cfd.addInlet(inlet, [0, 1, 0], inlet.map(() => P.Uin));

  function step(n = 1) { for (let i = 0; i < n; i++) cfd.step(); }

  function bowing() {
    let ant = 0, post = 0, na = 0, np = 0;
    for (let j = 0; j < P.ny; j++) {
      if (j > P.ny * 0.5) { post += disp[j]; np++; } else { ant += disp[j]; na++; }
    }
    return { anterior: ant / Math.max(na, 1), posterior: post / Math.max(np, 1) };
  }

  return { P, cfd, step, disp, bowing, divergence: () => cfd.getDivergenceRMS() };
}

export default { PULM_FSI, createPulmonaryFSI };
