/* Human Atlas — HPG menstrual cycle (educational only).
   GnRH pulse frequency, LH/FSH, follicular oestradiol surge, corpus luteum
   progesterone. Units: IU/L, pg/mL, ng/mL, days. */
export const HPG = { day: 1, gnrh: 1, lh: 5, fsh: 5, estradiol: 40, progesterone: 0.5, dt: 0.01 };
export function createMenstrualCycle(opts = {}) {
  const P = Object.assign({}, HPG, opts);
  const S = { day: 1, lh: 5, fsh: 5, estradiol: 40, progesterone: 0.5, t: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    S.day = 1 + (S.t % 28);
    const d = S.day;
    const follicular = Math.exp(-Math.pow((d - 12) / 3, 2));      // late follicular oestradiol surge
    const luteal = d > 14 && d < 28 ? Math.exp(-Math.pow((d - 21) / 4, 2)) : 0;
    S.estradiol = 40 + 300 * follicular + 100 * luteal;
    S.progesterone = 0.5 + 15 * luteal;
    S.lh = 5 + 60 * Math.exp(-Math.pow((d - 13.5) / 0.8, 2)) + 3 * luteal;
    S.fsh = 5 + 10 * Math.exp(-Math.pow((d - 13.5) / 1.5, 2)) + 3 * follicular;
    return { day: S.day, lh: S.lh, fsh: S.fsh, estradiol: S.estradiol, progesterone: S.progesterone, t: S.t };
  }
  return { P, S, step };
}
export default { HPG, createMenstrualCycle };
