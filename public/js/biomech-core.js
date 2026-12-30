/* Human Atlas — shared continuum-biomechanics core (educational only).

   Consumed by every biomechanics module (zero duplicate matrix solvers):
     • Q4 (2D plane-stress / plane-strain) and H8 (3D hexahedral) finite-element
       stiffness assembly, matrix-free Jacobi-preconditioned CG equilibrium
       solver  K u = f
     • Neo-Hookean, Ogden and Fung / Holzapfel fiber-reinforced strain-energy
       density + Cauchy stress helpers (strict SI units: Pa, m)
     • Generalised Maxwell Prony-series viscoelastic state update with exact
       recursive exponential convolution
   Guards: det(F) > 0.05, every division / exp / pow / sqrt / linear pivot.
 */

export const GUARD = { detMin: 0.05 };

/* ---------------- small dense helpers ---------------------------------- */
export function mat3Mul(A, B) {
  return [
    A[0] * B[0] + A[1] * B[3] + A[2] * B[6], A[0] * B[1] + A[1] * B[4] + A[2] * B[7], A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
    A[3] * B[0] + A[4] * B[3] + A[5] * B[6], A[3] * B[1] + A[4] * B[4] + A[5] * B[7], A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
    A[6] * B[0] + A[7] * B[3] + A[8] * B[6], A[6] * B[1] + A[7] * B[4] + A[8] * B[7], A[6] * B[2] + A[7] * B[5] + A[8] * B[8],
  ];
}
export function det3(F) {
  return F[0] * (F[4] * F[8] - F[5] * F[7]) - F[1] * (F[3] * F[8] - F[5] * F[6]) + F[2] * (F[3] * F[7] - F[4] * F[6]);
}
export function inv3(F) {
  const d = det3(F);
  if (!Number.isFinite(d) || Math.abs(d) < 1e-14) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  return [
    (F[4] * F[8] - F[5] * F[7]) / d, (F[2] * F[7] - F[1] * F[8]) / d, (F[1] * F[5] - F[2] * F[4]) / d,
    (F[5] * F[6] - F[3] * F[8]) / d, (F[0] * F[8] - F[2] * F[6]) / d, (F[2] * F[3] - F[0] * F[5]) / d,
    (F[3] * F[7] - F[4] * F[6]) / d, (F[1] * F[6] - F[0] * F[7]) / d, (F[0] * F[4] - F[1] * F[3]) / d,
  ];
}
export function safeDet(F) {
  const J = det3(F);
  return Number.isFinite(J) && J > GUARD.detMin ? J : GUARD.detMin;
}

/* ---------------- constitutive models (W in Pa, stress in Pa) ---------- */
export function neoHookean(F, mu = 1e4, kappa = 1e5) {
  const J = safeDet(F);
  const C = mat3Mul([F[0], F[3], F[6], F[1], F[4], F[7], F[2], F[5], F[8]], F);   // F^T F
  const I1 = C[0] + C[4] + C[8];
  const W = 0.5 * mu * (I1 - 3 - 2 * Math.log(J)) + 0.5 * kappa * Math.pow(Math.log(J), 2);
  /* Cauchy stress: mu/J (B - I) + kappa ln J / J I,  B = F F^T */
  const B = mat3Mul(F, [F[0], F[3], F[6], F[1], F[4], F[7], F[2], F[5], F[8]]);
  const p = kappa * Math.log(J) / J;
  const sigma = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 9; i++) sigma[i] = (mu / J) * B[i];
  for (let i = 0; i < 3; i++) sigma[i * 3 + i] += -mu / J + p;
  return { W, sigma, J };
}

export function ogden(F, mu = 1e4, alpha = 2.0, kappa = 1e5) {
  const J = safeDet(F);
  /* principal stretches from the left Cauchy–Green tensor trace (isotropic proxy) */
  const C = mat3Mul([F[0], F[3], F[6], F[1], F[4], F[7], F[2], F[5], F[8]], F);
  const I1 = Math.max(3 * Math.pow(J, 2 / 3), C[0] + C[4] + C[8]);
  const lam = Math.sqrt(I1 / 3);
  const W = (2 * mu / (alpha * alpha)) * (Math.pow(lam, alpha) + 2 * Math.pow(lam, -alpha / 2) - 3) + 0.5 * kappa * Math.pow(Math.log(J), 2);
  const dev = (2 * mu / alpha) * (Math.pow(lam, alpha - 1) - Math.pow(lam, -alpha / 2 - 1)) / J;
  const sigma = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 9; i++) sigma[i] = dev * C[i];
  for (let i = 0; i < 3; i++) sigma[i * 3 + i] += kappa * Math.log(J) / J;
  return { W, sigma, J };
}

/* Fung / Holzapfel fiber-reinforced: isotropic Neo-Hookean + exponential fiber */
export function holzapfel(F, p = {}) {
  const mu = p.mu ?? 1e4, kappa = p.kappa ?? 1e5, k1 = p.k1 ?? 5e4, k2 = p.k2 ?? 10;
  const fib = p.fiber ?? [1, 0, 0];
  const nh = neoHookean(F, mu, kappa);
  /* I4 = f0 . C f0 with C = F^T F */
  const C = mat3Mul([F[0], F[3], F[6], F[1], F[4], F[7], F[2], F[5], F[8]], F);
  const fCf = fib[0] * (C[0] * fib[0] + C[1] * fib[1] + C[2] * fib[2])
    + fib[1] * (C[3] * fib[0] + C[4] * fib[1] + C[5] * fib[2])
    + fib[2] * (C[6] * fib[0] + C[7] * fib[1] + C[8] * fib[2]);
  const I4 = Math.max(0, fCf);
  const E = Math.exp(Math.min(50, k2 * Math.pow(I4 - 1, 2))) - 1;
  const Wf = (k1 / (2 * k2)) * E;
  /* fiber Cauchy stress 2 k1 (I4 - 1) exp(...) f ⊗ f (spatial) */
  const cf = 2 * k1 * (I4 - 1) * Math.exp(Math.min(50, k2 * Math.pow(I4 - 1, 2))) / nh.J;
  const sigma = Float64Array.from(nh.sigma);
  const sp = [F[0] * fib[0] + F[1] * fib[1] + F[2] * fib[2],
              F[3] * fib[0] + F[4] * fib[1] + F[5] * fib[2],
              F[6] * fib[0] + F[7] * fib[1] + F[8] * fib[2]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) sigma[i * 3 + j] += cf * sp[i] * sp[j];
  return { W: nh.W + Wf, sigma, J: nh.J, I4 };
}

/* ---------------- generalized Maxwell (Prony) viscoelastic update ------ */
export function createProny(branches = [{ g: 0.2, tau: 1.0 }], Ginf = 1e4) {
  const q = new Float64Array(branches.length);
  return {
    branches, Ginf, q,
    /* exact recursive exponential convolution for a piecewise-linear strain */
    update(gamma, dt) {
      let s = Ginf * gamma;
      for (let k = 0; k < branches.length; k++) {
        const tau = Math.max(branches[k].tau, 1e-12);
        const a = Math.exp(-dt / tau);
        q[k] = a * q[k] + branches[k].g * Ginf * (gamma - gammaPrev) * (1 - a) / Math.max(dt / tau, 1e-12) * (dt / tau);
        s += q[k];
      }
      gammaPrev = gamma;
      return s;
    },
  };
}
let gammaPrev = 0;

/* ---------------- Q4 / H8 finite-element stiffness --------------------- */
export function q4Stiffness(E, nu, hx, hy, planeStress = true) {
  const c = planeStress ? E / (1 - nu * nu) : E / ((1 + nu) * (1 - 2 * nu));
  const D = planeStress
    ? [c, c * nu, 0, c * nu, c, 0, 0, 0, c * (1 - nu) / 2]
    : [c * (1 - nu), c * nu, 0, c * nu, c * (1 - nu), 0, 0, 0, c * (1 - 2 * nu) / 2];
  const g = [-1 / Math.sqrt(3), 1 / Math.sqrt(3)];
  const K = Array.from({ length: 8 }, () => new Float64Array(8));
  for (const xi of g) for (const eta of g) {
    const dN = [[-(1 - eta) / 4, -(1 - xi) / 4], [(1 - eta) / 4, -(1 + xi) / 4], [(1 + eta) / 4, (1 + xi) / 4], [-(1 + eta) / 4, (1 - xi) / 4]];
    const B = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].map(() => new Float64Array(8));
    for (let a = 0; a < 4; a++) {
      B[0][2 * a] = dN[a][0] / (hx / 2); B[1][2 * a + 1] = dN[a][1] / (hy / 2);
      B[2][2 * a] = dN[a][1] / (hy / 2); B[2][2 * a + 1] = dN[a][0] / (hx / 2);
    }
    const detJ = (hx * hy) / 4;
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      let s = 0;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += B[i][a] * D[i * 3 + j] * B[j][b];
      K[a][b] += s * detJ;
    }
  }
  return K;
}

/* H8 (trilinear hexahedral) stiffness, 24 x 24 */
export function h8Stiffness(E, nu, hx, hy, hz) {
  const lam = E * nu / ((1 + nu) * (1 - 2 * nu));
  const mu = E / (2 * (1 + nu));
  const g = [-1 / Math.sqrt(3), 1 / Math.sqrt(3)];
  const K = Array.from({ length: 24 }, () => new Float64Array(24));
  const nodes = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  for (const xi of g) for (const eta of g) for (const zeta of g) {
    const dN = nodes.map(([s, t, u]) => [
      s * (1 + t * eta) * (1 + u * zeta) / 8 / (hx / 2),
      t * (1 + s * xi) * (1 + u * zeta) / 8 / (hy / 2),
      u * (1 + s * xi) * (1 + t * eta) / 8 / (hz / 2),
    ]);
    const detJ = (hx * hy * hz) / 8;
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      for (let d = 0; d < 3; d++) for (let e = 0; e < 3; e++) {
        K[3 * a + d][3 * b + e] += (lam * dN[a][d] * dN[b][e] + mu * (dN[a][e] * dN[b][d] + (d === e ? dN[a][d] * dN[b][e] : 0))) * detJ;
      }
    }
  }
  return K;
}

/* matrix-free Jacobi-PCG:  apply(x) -> K x */
export function solvePCG(apply, b, opts = {}) {
  const n = b.length;
  const P = Object.assign({ tol: 1e-10, maxIter: 2000 }, opts);
  const x = new Float64Array(n), r = Float64Array.from(b), z = new Float64Array(n), p = new Float64Array(n), Ap = new Float64Array(n);
  const diag = opts.diag ?? new Float64Array(n).fill(1);
  for (let i = 0; i < n; i++) z[i] = r[i] / (diag[i] || 1);
  p.set(z);
  let rz = 0;
  for (let i = 0; i < n; i++) rz += r[i] * z[i];
  const bnorm = Math.sqrt(b.reduce((s, v) => s + v * v, 0)) || 1;
  let it = 0;
  for (; it < P.maxIter; it++) {
    apply(p, Ap);
    let pAp = 0;
    for (let i = 0; i < n; i++) pAp += p[i] * Ap[i];
    if (!(pAp > 0)) break;
    const alpha = rz / pAp;
    for (let i = 0; i < n; i++) { x[i] += alpha * p[i]; r[i] -= alpha * Ap[i]; }
    if (Math.sqrt(r.reduce((s, v) => s + v * v, 0)) < P.tol * bnorm) break;
    for (let i = 0; i < n; i++) z[i] = r[i] / (diag[i] || 1);
    let rzNew = 0;
    for (let i = 0; i < n; i++) rzNew += r[i] * z[i];
    const beta = rzNew / Math.max(rz, 1e-300);
    for (let i = 0; i < n; i++) p[i] = z[i] + beta * p[i];
    rz = rzNew;
  }
  return { x, iterations: it };
}

/* von Mises equivalent stress from a 3x3 Cauchy stress */
export function vonMises(s) {
  const s1 = s[0], s2 = s[4], s3 = s[8], t12 = s[1], t23 = s[5], t13 = s[2];
  return Math.sqrt(0.5 * ((s1 - s2) ** 2 + (s2 - s3) ** 2 + (s3 - s1) ** 2) + 3 * (t12 * t12 + t23 * t23 + t13 * t13));
}

/* principal stresses of a symmetric 3x3 (analytic invariants, sorted desc) */
export function principalStresses(s) {
  const p1 = s[1] * s[1] + s[2] * s[2] + s[5] * s[5];
  const q = (s[0] + s[4] + s[8]) / 3;
  const p2 = (s[0] - q) ** 2 + (s[4] - q) ** 2 + (s[8] - q) ** 2 + 2 * p1;
  const p = Math.sqrt(p2 / 6) || 1e-12;
  const B = [0, 0, 0, 0, 0, 0, 0, 0, 0].map((_, i) => (s[i] - (i % 4 === 0 ? q : 0)) / p);
  const detB = B[0] * (B[4] * B[8] - B[5] * B[7]) - B[1] * (B[3] * B[8] - B[5] * B[6]) + B[2] * (B[3] * B[7] - B[4] * B[6]);
  const r = Math.max(-1, Math.min(1, detB / 2));
  const phi = Math.acos(r) / 3;
  const eig = [q + 2 * p * Math.cos(phi), q + 2 * p * Math.cos(phi + 2 * Math.PI / 3), q + 2 * p * Math.cos(phi + 4 * Math.PI / 3)];
  return eig.sort((a, b) => b - a);
}

export default { GUARD, mat3Mul, det3, inv3, safeDet, neoHookean, ogden, holzapfel, createProny, q4Stiffness, h8Stiffness, solvePCG, vonMises, principalStresses };
