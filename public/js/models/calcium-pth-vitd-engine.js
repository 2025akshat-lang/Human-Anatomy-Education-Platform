/* Human Atlas — calcium–PTH–vitamin D axis (educational only).
   Ionised Ca2+ -> CaSR -> PTH -> calcitriol -> bone/gut/kidney. Units: mmol/L, pg/mL. */
export const CALCIUM = { ca: 1.2, pth: 30, calcitriol: 100, bone: 1, dt: 0.1 };
export function createCalciumAxis(opts = {}) {
  const P = Object.assign({}, CALCIUM, opts);
  const S = { ca: P.ca, pth: P.pth, calcitriol: P.calcitriol, t: 0 };
  function step(dt = P.dt) {
    const pthTarget = 60 / (1 + Math.exp((S.ca - 1.2) * 12));      // sigmoid CaSR curve
    S.pth += dt * (pthTarget - S.pth) / 0.5;
    S.calcitriol += dt * (50 + 2 * S.pth - S.calcitriol) / 1;
    const flux = 0.02 * S.pth * 0.01 + 0.01 * S.calcitriol * 0.01 - 0.01 * (S.ca - 1.2);
    S.ca += dt * flux;
    S.t += dt;
    return { calcium: S.ca, pth: S.pth, calcitriol: S.calcitriol, t: S.t };
  }
  return { P, S, step };
}
export default { CALCIUM, createCalciumAxis };
