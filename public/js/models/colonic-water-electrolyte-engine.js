/* Human Atlas — colonic water and electrolyte absorption (educational only).
   ENaC / SCFA-coupled osmotic water absorption. Units: mL, mmol. */
export const COLON = { volume: 1000, enac: 1, scfa: 1, maxRate: 5, dt: 1 };
export function createColonicTransport(opts = {}) {
  const P = Object.assign({}, COLON, opts);
  const S = { volume: P.volume, sodium: 140, absorbedWater: 0, t: 0 };
  function step(dt = P.dt) {
    const rate = P.maxRate * (P.enac + P.scfa) / 2;
    const abs = Math.min(S.volume, rate * dt);
    S.volume -= abs;
    S.absorbedWater += abs;
    S.sodium = 140 * (1 - 0.5 * (S.absorbedWater / Math.max(P.volume, 1)));
    S.t += dt;
    return { volume: S.volume, sodium: S.sodium, waterAbsorbed: S.absorbedWater, t: S.t };
  }
  return { P, S, step };
}
export default { COLON, createColonicTransport };
