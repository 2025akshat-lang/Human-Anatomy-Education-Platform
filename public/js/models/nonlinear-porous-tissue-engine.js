/* Human Atlas — Darcy–Forchheimer porous tissue flow (educational only).

   Nonlinear porous-media interstitial flow
       -grad p = (mu/K) u + beta_F rho |u| u
   with a deformation-dependent permeability K(phi).  Units: Pa, m/s, m^2.
 */
export const NPT = { N: 64, L: 1e-3, mu: 1e-3, K0: 1e-12, betaF: 0.5, rho: 1000, phi0: 0.2, dpdx: 200 };

export function permeability(phi, P = NPT) {
  const p = Math.max(0.02, Math.min(0.95, phi));
  return P.K0 * Math.pow(p / P.phi0, 3) * Math.pow((1 - P.phi0) / (1 - p), 2);
}

export function createPorousTissueFlow(opts = {}) {
  const P = Object.assign({}, NPT, opts);
  const N = P.N;
  const p = new Float64Array(N), phi = new Float64Array(N).fill(P.phi0), u = new Float64Array(N);
  for (let i = 0; i < N; i++) p[i] = P.dpdx * (P.L - i * P.L / (N - 1));
  const S = { t: 0, meanVelocity: 0, meanPermeability: 0 };

  function step(dt = 0.01) {
    S.t += dt;
    for (let i = 0; i < N; i++) {
      const K = permeability(phi[i], P);
      const gradp = P.dpdx;
      /* quadratic Forchheimer: a |u|^2 + b u - gradp = 0 */
      const a = P.betaF * P.rho, b = P.mu / Math.max(K, 1e-18);
      u[i] = (-b + Math.sqrt(Math.max(0, b * b + 4 * a * gradp))) / (2 * Math.max(a, 1e-12));
      if (!Number.isFinite(u[i])) u[i] = 0;
      /* compaction: higher flow compresses the matrix (phi decreases) */
      phi[i] = Math.max(0.02, Math.min(0.9, phi[i] - dt * 0.001 * u[i]));
    }
    S.meanVelocity = u.reduce((a, b2) => a + b2, 0) / N;
    S.meanPermeability = phi.reduce((a, b2) => a + permeability(b2, P), 0) / N;
    return { meanVelocity: S.meanVelocity, meanPermeability: S.meanPermeability, porosity: phi[0], t: S.t };
  }

  return { P, p, phi, u, S, step, permeability: (f) => permeability(f, P) };
}

export default { NPT, permeability, createPorousTissueFlow };
