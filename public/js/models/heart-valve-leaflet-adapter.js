/* Human Atlas — heart valve leaflet adapter (educational only).

   Thin adapter over cardiac-valve-fsi-engine.js exposing N_L = 24 leaflet
   curvature, bending moment and tip coaptation gap profiles.
 */
import { createValveFSI } from './cardiac-valve-fsi-engine.js';

export function createLeafletAdapter(opts = {}) {
  const fsi = createValveFSI(opts);

  function curvature(X, Y) {
    const NL = fsi.NL;
    const k = new Float32Array(NL);
    for (let i = 1; i < NL - 1; i++) {
      const dx1 = X[i] - X[i - 1], dy1 = Y[i] - Y[i - 1];
      const dx2 = X[i + 1] - X[i], dy2 = Y[i + 1] - Y[i];
      const ang = Math.atan2(dx1 * dy2 - dy1 * dx2, dx1 * dx2 + dy1 * dy2);
      const ds = 0.5 * (Math.hypot(dx1, dy1) + Math.hypot(dx2, dy2)) + 1e-12;
      k[i] = ang / ds;
    }
    return k;
  }

  function profile() {
    const up = curvature(fsi.upX, fsi.upY);
    const lo = curvature(fsi.loX, fsi.loY);
    const EI = fsi.P?.EI ?? 1e-9;
    const bendingUp = Float32Array.from(up, (v) => EI * v);
    const bendingLo = Float32Array.from(lo, (v) => EI * v);
    const gapProfile = new Float32Array(fsi.NL);
    for (let k = 0; k < fsi.NL; k++) gapProfile[k] = fsi.upY[k] - fsi.loY[k];
    return { NL: fsi.NL, curvatureUpper: up, curvatureLower: lo, bendingUpper: bendingUp,
      bendingLower: bendingLo, coaptationGap: gapProfile, tipGap: fsi.minGap(), goa: fsi.goa() };
  }

  return { fsi, profile, curvature, step: (n = 1) => fsi.step(n) };
}

export default { createLeafletAdapter };
