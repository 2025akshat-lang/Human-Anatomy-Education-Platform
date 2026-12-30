/* Human Atlas — wound healing phases (educational only).
   Haemostasis -> inflammation -> fibroblast collagen proliferation -> remodelling. Units: days, %. */
export const WOUND = { t: 0, collagen: 0, inflammation: 0, dt: 0.05 };
export function createWoundHealing(opts = {}) {
  const P = Object.assign({}, WOUND, opts);
  const S = { collagen: 0, inflammation: 0, strength: 0, t: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    const t = S.t;
    S.inflammation = t < 1 ? 0.5 : t < 4 ? 1 : Math.max(0, 1 - (t - 4) / 3);
    const prolif = t > 3 && t < 20 ? Math.exp(-Math.pow((t - 8) / 5, 2)) : 0;
    S.collagen += dt * (prolif * 1.0 - 0.005 * S.collagen);
    S.strength = 0.2 * S.collagen * (t > 20 ? 1 : 0.5);
    return { collagen: S.collagen, inflammation: S.inflammation, strength: S.strength,
      phase: t < 0.5 ? 'hemostasis' : t < 4 ? 'inflammation' : t < 21 ? 'proliferation' : 'remodelling', t };
  }
  return { P, S, step };
}
export default { WOUND, createWoundHealing };
