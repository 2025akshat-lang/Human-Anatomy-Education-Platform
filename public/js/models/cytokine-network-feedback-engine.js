/* Human Atlas — cytokine network feedback (educational only).
   TNF-alpha / IL-6 pro-inflammatory vs IL-10 anti-inflammatory loop. Units: pg/mL. */
export const CYTOKINE = { tnf: 1, il6: 1, il10: 0.5, stimulus: 0, dt: 0.05 };
export function createCytokineNetwork(opts = {}) {
  const P = Object.assign({}, CYTOKINE, opts);
  const S = { tnf: P.tnf, il6: P.il6, il10: P.il10, t: 0 };
  function step(dt = P.dt) {
    S.tnf += dt * (P.stimulus * 2 + 0.2 * S.il6 - 0.1 * S.il10 - 0.05 * S.tnf);
    S.il6 += dt * (0.3 * S.tnf - 0.1 * S.il10 - 0.05 * S.il6);
    S.il10 += dt * (0.2 * S.tnf + 0.1 * S.il6 - 0.1 * S.il10);
    S.t += dt;
    return { tnf: S.tnf, il6: S.il6, il10: S.il10, t: S.t };
  }
  return { P, S, step };
}
export default { CYTOKINE, createCytokineNetwork };
