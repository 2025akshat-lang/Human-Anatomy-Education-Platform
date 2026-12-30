/* Human Atlas — nonlinear myocardial deformation (educational only).

   3D thick-walled truncated-ellipsoid left ventricle (N_r x N_theta x N_z =
   8 x 24 x 16 hexahedral grid) with the orthotropic Holzapfel–Ogden
   strain-energy function (isotropic ground matrix + fibre f0, sheet s0 and
   fibre–sheet shear invariants I1, I4f, I4s, I8fs) plus active fibre stress
   T_a(t) (f ⊗ f).  Near-incompressibility via the volumetric penalty
   0.5 kappa (J - 1)^2 with J = det(F) > 0.05 guarded everywhere.
   Units: Pa, m, s.
 */
import { mat3Mul, det3, safeDet } from '../biomech-core.js';

export const MYO = {
  nr: 8, ntheta: 24, nz: 16,
  rInner: 0.022, rOuter: 0.034,      // m (ED wall)
  zBase: 0.0, zApex: 0.075,          // m long axis
  a: 5.0, b: 0.3, a4: 18.0, b4: 0.3, a8: 2.0, b8: 0.3,   // HGO material (Pa, dimensionless)
  kappa: 1.0e6,                      // Pa volumetric penalty
  Tpeak: 6.0e4,                      // Pa peak active fibre stress
  tSystole: 0.30,                    // s
  dt: 0.002,                         // s
};

/* Holzapfel–Ogden strain energy from F and the local fibre/sheet directions */
export function hgoEnergy(F, f0, s0, P = MYO) {
  const J = safeDet(F);
  const C = mat3Mul([F[0], F[3], F[6], F[1], F[4], F[7], F[2], F[5], F[8]], F);   // F^T F
  const I1 = C[0] + C[4] + C[8];
  const quad = (u) => u[0] * (C[0] * u[0] + C[1] * u[1] + C[2] * u[2])
    + u[1] * (C[3] * u[0] + C[4] * u[1] + C[5] * u[2]) + u[2] * (C[6] * u[0] + C[7] * u[1] + C[8] * u[2]);
  const I4f = Math.max(0, quad(f0));
  const I4s = Math.max(0, quad(s0));
  const fs = f0[0] * (C[0] * s0[0] + C[1] * s0[1] + C[2] * s0[2])
    + f0[1] * (C[3] * s0[0] + C[4] * s0[1] + C[5] * s0[2])
    + f0[2] * (C[6] * s0[0] + C[7] * s0[1] + C[8] * s0[2]);
  const I8fs = fs * fs;
  const W = (P.a / (2 * P.b)) * (Math.exp(Math.min(40, P.b * (I1 - 3))) - 1)
    + (P.a4 / (2 * P.b4)) * (Math.exp(Math.min(40, P.b4 * Math.pow(I4f - 1, 2))) - 1)
    + (P.a8 / (2 * P.b8)) * (Math.exp(Math.min(40, P.b8 * I8fs)) - 1)
    + 0.5 * P.kappa * Math.pow(J - 1, 2);
  return { W, J, I1, I4f, I4s, I8fs };
}

export function createMyocardialDeformation(opts = {}) {
  const P = Object.assign({}, MYO, opts);
  /* deformation state per grid node: stretch ratios and twist angle */
  const n = P.nr * P.ntheta * P.nz;
  const lambdaTheta = new Float32Array(n).fill(1);
  const lambdaR = new Float32Array(n).fill(1);
  const lambdaZ = new Float32Array(n).fill(1);
  const twist = new Float32Array(n);              // rad
  const energy = new Float32Array(n);
  const Jfield = new Float32Array(n).fill(1);
  let t = 0, Ta = 0;

  const idx = (ir, it, iz) => (iz * P.ntheta + it) * P.nr + ir;

  /* fibre helix angle rotates transmurally (endo +60 -> epi -60 deg) */
  function fibreAt(ir) {
    const f = ir / Math.max(P.nr - 1, 1);
    const ang = (60 - 120 * f) * Math.PI / 180;
    return { f0: [Math.cos(ang), Math.sin(ang), 0], s0: [-Math.sin(ang), Math.cos(ang), 0] };
  }

  /* active fibre stress waveform (systolic ejection) */
  function activeStress(tt) {
    const ph = (tt % 0.85) / 0.85;
    return ph < P.tSystole ? P.Tpeak * Math.pow(Math.sin(Math.PI * ph / P.tSystole), 1.5) : 0;
  }

  function step(dt = P.dt) {
    t += dt;
    Ta = activeStress(t);
    for (let iz = 0; iz < P.nz; iz++) for (let it = 0; it < P.ntheta; it++) for (let ir = 0; ir < P.nr; ir++) {
      const i = idx(ir, it, iz);
      const f = ir / Math.max(P.nr - 1, 1);                 // 0 = endo
      const zf = iz / Math.max(P.nz - 1, 1);                // 0 = base, 1 = apex
      /* systolic kinematics: circumferential + longitudinal shortening with
         radial thickening (near-incompressible), twist growing toward the apex */
      const act = Ta / P.Tpeak;
      const lTh = 1 - 0.15 * act * (0.6 + 0.4 * f);
      const lZ = 1 - 0.12 * act * (0.5 + 0.5 * (1 - zf));
      const lR = 1 / Math.max(lTh * lZ, 1e-6);              // incompressibility
      lambdaTheta[i] = lTh; lambdaZ[i] = lZ; lambdaR[i] = lR;
      /* twist: apex rotates counterclockwise (+), base clockwise (-) */
      twist[i] = (zf - 0.35) * 0.14 * act;
      const F = [lR, 0, 0, 0, lTh, twist[i] * lTh, 0, 0, lZ];
      const { f0, s0 } = fibreAt(ir);
      const e = hgoEnergy(F, f0, s0, P);
      energy[i] = e.W + Ta * e.I4f;
      Jfield[i] = det3(F);
      if (!Number.isFinite(Jfield[i]) || Jfield[i] < 0.05) Jfield[i] = 0.05;
    }
    return { Ta, t };
  }

  function readouts() {
    let thick = 0, Jmin = Infinity, base = 0, apex = 0, nb = 0, na = 0;
    for (let iz = 0; iz < P.nz; iz++) for (let it = 0; it < P.ntheta; it++) for (let ir = 0; ir < P.nr; ir++) {
      const i = idx(ir, it, iz);
      thick += lambdaR[i]; Jmin = Math.min(Jmin, Jfield[i]);
      if (iz === 0) { base += twist[i]; nb++; }
      if (iz === P.nz - 1) { apex += twist[i]; na++; }
    }
    const nT = P.nr * P.ntheta * P.nz;
    return { wallThickening: thick / nT - 1, Jmin, baseTwist: base / nb, apexTwist: apex / na,
      twistDifference: apex / na - base / nb };
  }

  return { P, nr: P.nr, ntheta: P.ntheta, nz: P.nz, lambdaTheta, lambdaR, lambdaZ, twist, energy, Jfield,
    step, readouts, hgoEnergy, get Ta() { return Ta; } };
}

export default { MYO, hgoEnergy, createMyocardialDeformation };
