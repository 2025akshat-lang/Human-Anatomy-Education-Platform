/* Human Atlas — erythropoietin and hypoxia (educational only).
   Renal HIF-2alpha O2 sensing -> EPO -> reticulocyte / RBC pool. Units: mmHg, mU/mL. */
export const EPO = { pO2: 95, hif: 1, epo: 10, rbc: 5.0, reticulocyte: 1.0, dt: 0.1 };
export function createErythropoietin(opts = {}) {
  const P = Object.assign({}, EPO, opts);
  const S = { hif: P.hif, epo: P.epo, rbc: P.rbc, reticulocyte: P.reticulocyte, t: 0 };
  function step(dt = P.dt) {
    const hifTarget = 1 / (1 + Math.pow(P.pO2 / 60, 3));
    S.hif += dt * (hifTarget - S.hif) / 0.5;
    S.epo += dt * (5 + 40 * S.hif - S.epo) / 1;
    S.reticulocyte += dt * (0.2 * S.epo / 20 - 0.3 * S.reticulocyte);
    S.rbc += dt * (0.3 * S.reticulocyte - 0.0003 * S.rbc);
    S.t += dt;
    return { pO2: P.pO2, hif: S.hif, epo: S.epo, rbc: S.rbc, reticulocyte: S.reticulocyte, t: S.t };
  }
  return { P, S, step, setPO2: (v) => { P.pO2 = v; } };
}
export default { EPO, createErythropoietin };
