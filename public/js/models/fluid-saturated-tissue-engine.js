/* Human Atlas — finite-deformation Biot consolidation (educational only).

   Biot consolidation column with deformation-dependent Kozeny–Carman
   permeability  K(J) = K0 ((J - phi_s0)/(1 - phi_s0))^3 / J.
   Units: Pa, m, s.
 */
export const BIOT = { J: 1.0, phiS0: 0.3, K0: 1e-15, mu: 1e-3, E: 1e5, load: 500, dt: 1 };

export function kozenyCarman(J, P = BIOT) {
  const num = Math.max(J - P.phiS0, 1e-6);
  return P.K0 * Math.pow(num / (1 - P.phiS0), 3) / Math.max(J, 1e-6);
}

export function createBiotConsolidation(opts = {}) {
  const P = Object.assign({}, BIOT, opts);
  const S = { J: P.J, pPore: 0, t: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    const K = kozenyCarman(S.J, P);
    /* consolidation: the pore pressure drains with the deformation-dependent permeability */
    const k = K / P.mu;
    S.pPore += dt * (-S.pPore * k * 1e10 + P.load * 0.1);
    S.pPore = Math.max(0, S.pPore);
    S.J = Math.max(P.phiS0 + 1e-4, 1 - S.pPore / P.E);
    return { J: S.J, porePressure: S.pPore, permeability: K, t: S.t };
  }
  return { P, S, step, kozenyCarman: (J) => kozenyCarman(J, P) };
}

export default { BIOT, kozenyCarman, createBiotConsolidation };
