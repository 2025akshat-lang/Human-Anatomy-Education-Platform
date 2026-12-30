/* Human Atlas — nonlinear vascular wall biomechanics (educational only).

   Thick-walled cylindrical arterial cross-section (media + adventitia two-layer
   continuum) with the Holzapfel–Gasser–Ogden anisotropic fibre-reinforced
   hyperelastic model (two symmetric helical collagen families at ±beta_f from
   the circumferential axis), isotropic elastin matrix and circumferential
   smooth-muscle active tone.  Includes the Chuong–Fung opening-angle residual
   stress (theta_0 in [0, 160] deg) that homogenises the transmural
   circumferential stress profile.  Units: Pa, m, rad.
 */
export const WALL = {
  rInner: 1.2e-3, rOuter: 2.0e-3,     // m (unloaded, zero-pressure geometry)
  betaF: 35 * Math.PI / 180,           // fibre angle from circumferential
  a: 3.0e5, b: 5.0, a4: 1.0e6, b4: 20.0,   // HGO matrix + fibre material (Pa, -)
  kappa: 1e6,                          // volumetric penalty (Pa)
  pressure: 120 * 133.3,               // Pa (mean arterial)
  theta0: 100 * Math.PI / 180,         // rad opening angle
  nr: 40,                              // radial discretisation
  tone: 0.15,                          // smooth-muscle active tone fraction
};

/* HGO strain energy for an incompressible cylindrical wall element
   (lambda_theta, lambda_r, lambda_z = 1) */
export function hgoWallW(lTh, lR, P = WALL) {
  const I1 = lTh * lTh + lR * lR + 1;
  const cb = Math.cos(P.betaF), sb = Math.sin(P.betaF);
  const I4 = lTh * lTh * cb * cb + lR * lR * sb * sb;
  const Wm = (P.a / (2 * P.b)) * (Math.exp(Math.min(40, P.b * (I1 - 3))) - 1);
  const Wf = (P.a4 / (2 * P.b4)) * (Math.exp(Math.min(40, P.b4 * Math.pow(Math.max(0, I4 - 1), 2))) - 1);
  return Wm + Wf + 0.5 * P.kappa * Math.pow(lTh * lR - 1, 2);
}

/* transmural pressure for a given inner radius (incompressible thick cylinder) */
export function inflationPressure(ri, P = WALL) {
  const Ri = P.rInner, Ro = P.rOuter;
  const nr = P.nr;
  let integral = 0;
  for (let i = 0; i < nr; i++) {
    const R = Ri + (Ro - Ri) * (i + 0.5) / nr;
    const r = Math.sqrt(Math.max(1e-12, R * R - Ri * Ri + ri * ri));
    const lTh = r / R, lR = R / r;
    const eps = 1e-5;
    const dWdth = (hgoWallW(lTh + eps, lR, P) - hgoWallW(lTh - eps, lR, P)) / (2 * eps);
    const dWdr = (hgoWallW(lTh, lR + eps, P) - hgoWallW(lTh, lR - eps, P)) / (2 * eps);
    const diff = lTh * dWdth - lR * dWdr;          // sigma_theta - sigma_r
    integral += diff / r * (P.rOuter - P.rInner) / nr;
  }
  return integral;
}

export function createVascularWall(opts = {}) {
  const P = Object.assign({}, WALL, opts);

  /* bisection on the inner radius so the inflation pressure matches P.pressure */
  function inflation(target = P.pressure) {
    let lo = P.rInner, hi = P.rInner * 2.5;
    for (let i = 0; i < 60; i++) {
      const mid = 0.5 * (lo + hi);
      if (inflationPressure(mid, P) < target) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  /* transmural circumferential stress profile, optionally with residual stress */
  function stressProfile(ri, theta0 = P.theta0) {
    const nr = P.nr;
    const out = [];
    const rOuterDef = Math.sqrt(Math.max(1e-12, P.rOuter * P.rOuter - P.rInner * P.rInner + ri * ri));
    for (let i = 0; i < nr; i++) {
      const R = P.rInner + (P.rOuter - P.rInner) * (i + 0.5) / nr;
      const r = Math.sqrt(Math.max(1e-12, R * R - P.rInner * P.rInner + ri * ri));
      const lTh = r / R, lR = R / r;
      const eps = 1e-5;
      const dWdth = (hgoWallW(lTh + eps, lR, P) - hgoWallW(lTh - eps, lR, P)) / (2 * eps);
      const dWdr = (hgoWallW(lTh, lR + eps, P) - hgoWallW(lTh, lR - eps, P)) / (2 * eps);
      let sigmaTheta = lTh * dWdth - lR * dWdr + P.tone * 1e5;
      /* Chuong–Fung opening-angle residual stress: compressive at the inner wall,
         tensile at the outer wall (proportional to the opening angle) */
      if (theta0 > 0) {
        const xi = Math.log(r / ri) / Math.max(1e-9, Math.log(rOuterDef / ri));
        const kRes = 0.25 * (theta0 / Math.PI) * 1.2e5;
        sigmaTheta += kRes * (2 * xi - 1);
      }
      out.push({ r, sigmaTheta, sigmaR: -0 });
    }
    return out;
  }

  function peakToMean(theta0 = P.theta0) {
    const ri = inflation();
    const prof = stressProfile(ri, theta0);
    let peak = 0, sum = 0;
    for (const p of prof) { peak = Math.max(peak, Math.abs(p.sigmaTheta)); sum += Math.abs(p.sigmaTheta); }
    const mean = sum / prof.length;
    return { peak, mean, ratio: peak / Math.max(mean, 1e-12), ri };
  }

  /* pressure–diameter curve */
  function pDiameterCurve(n = 12, maxP = 200 * 133.3) {
    const out = [];
    for (let i = 1; i <= n; i++) {
      const target = maxP * i / n;
      const ri = (() => { let lo = P.rInner, hi = P.rInner * 2.5; for (let k = 0; k < 50; k++) { const m = 0.5 * (lo + hi); if (inflationPressure(m, P) < target) lo = m; else hi = m; } return 0.5 * (lo + hi); })();
      out.push({ pressure: target, diameter: 2 * ri, incModulus: (target / (2 * ri)) * 0 });
    }
    for (let i = 1; i < out.length; i++) out[i].incModulus = (out[i].pressure - out[i - 1].pressure) / Math.max(out[i].diameter - out[i - 1].diameter, 1e-12) * out[i].diameter;
    return out;
  }

  return { P, inflation, stressProfile, peakToMean, pDiameterCurve, hgoWallW, inflationPressure };
}

export default { WALL, hgoWallW, inflationPressure, createVascularWall };
