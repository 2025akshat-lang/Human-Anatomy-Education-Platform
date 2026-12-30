/* Human Atlas — cutaneous vitamin D synthesis (educational only).
   UV-B 7-dehydrocholesterol -> hepatic 25-OH -> renal 1,25-(OH)2D. Units: nmol/L, mW/m^2. */
export const VITD = { uvb: 1, skinD3: 20, d25: 60, d125: 100, dt: 0.1 };
export function createVitaminD(opts = {}) {
  const P = Object.assign({}, VITD, opts);
  const S = { d3: P.skinD3, d25: P.d25, d125: P.d125, t: 0 };
  function step(dt = P.dt) {
    S.d3 += dt * (0.2 * P.uvb - 0.05 * S.d3);
    S.d25 += dt * (0.02 * S.d3 - 0.005 * S.d25);
    S.d125 += dt * (0.01 * S.d25 / (1 + S.d125 / 150) - 0.01 * S.d125);
    S.t += dt;
    return { skinD3: S.d3, calcidiol: S.d25, calcitriol: S.d125, t: S.t };
  }
  return { P, S, step, setUVB: (v) => { P.uvb = v; } };
}
export default { VITD, createVitaminD };
