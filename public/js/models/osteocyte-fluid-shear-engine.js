/* Human Atlas — osteocyte fluid shear sensing (educational only).
   Lacunar–canalicular oscillatory flow -> sclerostin drop. Units: Pa, pg/mL. */
export const OSTEOCYTE = { shear: 0, sclerostin: 100, dt: 0.05, t: 0 };
export function createOsteocyteShear(opts = {}) {
  const P = Object.assign({}, OSTEOCYTE, opts);
  const S = { sclerostin: P.sclerostin, t: 0 };
  function step(dt = P.dt) {
    S.sclerostin += dt * (100 / (1 + P.shear * 2) - S.sclerostin) / 0.5;
    S.t += dt;
    return { fluidShear: P.shear, sclerostin: S.sclerostin, wntActivity: 1 / (1 + S.sclerostin / 100), t: S.t };
  }
  return { P, S, step, setShear: (s) => { P.shear = s; } };
}
export default { OSTEOCYTE, createOsteocyteShear };
