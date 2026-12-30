/* Human Atlas — bilirubin conjugation (educational only).
   Unconjugated vs UGT1A1 glucuronidated clearance pools. Units: mg/dL, s. */
export const BILI = { unconjugated: 1.0, conjugated: 0.2, ugt: 1, kConj: 0.01, kExcrete: 0.02, dt: 0.5 };
export function createBilirubinConjugation(opts = {}) {
  const P = Object.assign({}, BILI, opts);
  const S = { unconjugated: P.unconjugated, conjugated: P.conjugated, t: 0 };
  function step(dt = P.dt) {
    const conj = P.kConj * P.ugt * S.unconjugated * dt;
    S.unconjugated = Math.max(0, S.unconjugated - conj);
    S.conjugated += conj;
    S.conjugated = Math.max(0, S.conjugated - P.kExcrete * S.conjugated * dt);
    S.t += dt;
    return { unconjugated: S.unconjugated, conjugated: S.conjugated, total: S.unconjugated + S.conjugated, t: S.t };
  }
  return { P, S, step };
}
export default { BILI, createBilirubinConjugation };
