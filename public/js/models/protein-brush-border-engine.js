/* Human Atlas — protein digestion at the brush border (educational only).
   Endopeptidase cleavage + PEPT1 di/tripeptide transport. Units: g, s. */
export const PROTEIN = { substrate: 10, protease: 1, kCleave: 0.04, kPept1: 0.03, dt: 0.1 };
export function createProteinDigestion(opts = {}) {
  const P = Object.assign({}, PROTEIN, opts);
  const S = { protein: P.substrate, peptide: 0, absorbed: 0, t: 0 };
  function step(dt = P.dt) {
    const cl = P.kCleave * P.protease * S.protein * dt;
    S.protein = Math.max(0, S.protein - cl);
    S.peptide += cl;
    const ab = P.kPept1 * S.peptide * dt;
    S.peptide = Math.max(0, S.peptide - ab);
    S.absorbed += ab;
    S.t += dt;
    return { protein: S.protein, peptide: S.peptide, absorbed: S.absorbed, t: S.t };
  }
  return { P, S, step };
}
export default { PROTEIN, createProteinDigestion };
