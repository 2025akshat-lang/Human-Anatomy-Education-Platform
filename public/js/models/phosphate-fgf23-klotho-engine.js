/* Human Atlas — phosphate–FGF23–klotho axis (educational only).
   Renal NaPi2a/2c downregulation and calcitriol suppression. Units: mg/dL, pg/mL. */
export const PHOS = { phosphate: 3.5, fgf23: 40, dt: 0.1 };
export function createPhosphateFGF23(opts = {}) {
  const P = Object.assign({}, PHOS, opts);
  const S = { phosphate: P.phosphate, fgf23: P.fgf23, t: 0 };
  function step(dt = P.dt) {
    const fgfTarget = 20 + 15 * (S.phosphate - 2.5);
    S.fgf23 += dt * (fgfTarget - S.fgf23) / 2;
    const excretion = 0.3 * S.phosphate * (1 + S.fgf23 / 60);
    S.phosphate += dt * (0.8 - excretion);
    S.phosphate = Math.max(0.5, S.phosphate);
    S.t += dt;
    return { phosphate: S.phosphate, fgf23: S.fgf23, t: S.t };
  }
  return { P, S, step };
}
export default { PHOS, createPhosphateFGF23 };
