/* Human Atlas — olfactory receptor binding and adaptation (educational only).
   Combinatorial ORN dose–response + cAMP adaptation. Units: dimensionless. */
export const OLF = { Kd: 0.2, n: 1.5, adapt: 0.1, recov: 0.05, conc: 0, dt: 0.01 };
export function createOlfactory(opts = {}) {
  const P = Object.assign({}, OLF, opts);
  const S = { adapt: 0, t: 0 };
  function step(dt = P.dt) {
    const occ = Math.pow(P.conc, P.n) / (Math.pow(P.Kd, P.n) + Math.pow(P.conc, P.n));
    S.adapt += dt * (P.adapt * occ - P.recov * S.adapt);
    S.adapt = Math.max(0, Math.min(1, S.adapt));
    S.t += dt;
    return { occupancy: occ, camp: occ * (1 - S.adapt), adaptation: S.adapt, receptorCurrent: occ * (1 - S.adapt), t: S.t };
  }
  return { P, S, step, setConcentration: (c) => { P.conc = c; } };
}
export default { OLF, createOlfactory };
