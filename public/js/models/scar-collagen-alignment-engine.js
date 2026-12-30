/* Human Atlas — scar collagen alignment (educational only).
   Stress-guided anisotropic collagen fibre orientation tensor. Units: rad. */
export const SCAR = { stress: 0, angle: 0, alignment: 0, dt: 0.05 };
export function createScarAlignment(opts = {}) {
  const P = Object.assign({}, SCAR, opts);
  const S = { angle: 0, alignment: 0, t: 0 };
  function step(dt = P.dt) {
    /* fibres align with the principal stress direction and sharpen with stress */
    S.angle += dt * (P.angle - S.angle) / 2;
    S.alignment += dt * (Math.min(1, P.stress / 100) - S.alignment) / 3;
    S.t += dt;
    const c2 = Math.cos(S.angle) ** 2, s2 = Math.sin(S.angle) ** 2;
    return { orientation: S.angle, alignment: S.alignment, tensorXX: S.alignment * c2, tensorYY: S.alignment * s2, t: S.t };
  }
  return { P, S, step, set: (stress, angle) => { P.stress = stress; P.angle = angle; } };
}
export default { SCAR, createScarAlignment };
