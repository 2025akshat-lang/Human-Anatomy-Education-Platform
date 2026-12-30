/* Human Atlas — autophagy AMPK–mTORC1 balance (educational only).
   Energy-sensing AMPK activation vs nutrient-sensing mTORC1. Units: arbitrary. */
export const AUTOPHAGY = { ampk: 0.2, mtor: 0.8, energy: 1, dt: 0.02 };
export function createAutophagy(opts = {}) {
  const P = Object.assign({}, AUTOPHAGY, opts);
  const S = { ampk: P.ampk, mtor: P.mtor, autophagy: 0.1, t: 0 };
  function step(dt = P.dt) {
    const energyStress = Math.max(0, 1 - P.energy);
    S.ampk += dt * (0.2 + 2 * energyStress - S.ampk) / 0.5;
    S.mtor += dt * (P.energy * 1.0 / (1 + S.ampk) - S.mtor) / 0.5;
    S.autophagy += dt * (S.ampk * (1 - S.mtor * 0.8) - S.autophagy) / 0.5;
    S.t += dt;
    return { ampk: S.ampk, mtor: S.mtor, autophagy: S.autophagy, t: S.t };
  }
  return { P, S, step, setEnergy: (e) => { P.energy = e; } };
}
export default { AUTOPHAGY, createAutophagy };
