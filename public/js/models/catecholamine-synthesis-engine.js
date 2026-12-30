/* Human Atlas — catecholamine synthesis and release (educational only).
   Tyrosine hydroxylase rate-limiting flux, NE/Epi vesicle release, COMT/MAO decay. Units: nmol/L. */
export const CATECH = { tyrosine: 100, dopa: 1, dopamine: 0.5, ne: 2, epi: 0.5, dt: 0.05 };
export function createCatecholamine(opts = {}) {
  const P = Object.assign({}, CATECH, opts);
  const S = { dopamine: P.dopamine, ne: P.ne, epi: P.epi, t: 0 };
  function step(dt = P.dt, stress = 1) {
    const th = 0.05 * P.tyrosine * stress;                      // tyrosine hydroxylase (rate limiting)
    S.dopamine += dt * (th - 0.3 * S.dopamine);
    S.ne += dt * (0.3 * S.dopamine - 0.2 * S.ne);
    S.epi += dt * (0.1 * S.ne - 0.15 * S.epi);
    S.t += dt;
    return { dopamine: S.dopamine, norepinephrine: S.ne, epinephrine: S.epi, t: S.t };
  }
  return { P, S, step };
}
export default { CATECH, createCatecholamine };
