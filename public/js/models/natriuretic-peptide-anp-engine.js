/* Human Atlas — atrial natriuretic peptide (educational only).
   Atrial stretch -> ANP/BNP natriuresis and RAAS antagonism. Units: pg/mL. */
export const ANP = { stretch: 0, anp: 20, na: 140, raas: 1, dt: 0.1 };
export function createANP(opts = {}) {
  const P = Object.assign({}, ANP, opts);
  const S = { anp: P.anp, na: P.na, raas: P.raas, t: 0 };
  function step(dt = P.dt) {
    S.anp += dt * (20 + 60 * P.stretch - S.anp) / 0.5;
    S.raas += dt * (1 - 0.3 * S.anp / 60 - S.raas) / 2;
    S.na = Math.max(120, S.na - dt * 0.05 * (S.anp - 20) * 0.1);
    S.t += dt;
    return { anp: S.anp, sodium: S.na, raasActivity: S.raas, t: S.t };
  }
  return { P, S, step, setStretch: (v) => { P.stretch = v; } };
}
export default { ANP, createANP };
