/* Human Atlas — endothelial NO shear response (educational only).
   Shear-stress mechanosensing -> eNOS NO production -> cGMP relaxation. Units: Pa, nM. */
export const ENDO = { shear: 1.5, enos: 1, no: 10, cgmp: 1, dt: 0.05 };
export function createEndothelialNO(opts = {}) {
  const P = Object.assign({}, ENDO, opts);
  const S = { enos: P.enos, no: P.no, cgmp: P.cgmp, t: 0 };
  function step(dt = P.dt) {
    S.enos += dt * (P.shear / (P.shear + 1) - S.enos) / 0.5;
    S.no += dt * (5 + 30 * S.enos - S.no) / 0.5;
    S.cgmp += dt * (0.5 + 0.05 * S.no - S.cgmp) / 0.5;
    S.t += dt;
    return { shearStress: P.shear, enosActivity: S.enos, no: S.no, cgmp: S.cgmp, t: S.t };
  }
  return { P, S, step, setShear: (s) => { P.shear = s; } };
}
export default { ENDO, createEndothelialNO };
