/* Human Atlas — body water compartments (educational only).
   ICF / ISF / plasma osmotic equilibration after a water or saline load. Units: L, mOsm/kg. */
export const WATER = { icf: 25, isf: 12, plasma: 3, osm: 290, dt: 0.1 };
export function createBodyWater(opts = {}) {
  const P = Object.assign({}, WATER, opts);
  const S = { icf: P.icf, isf: P.isf, plasma: P.plasma, osm: P.osm, t: 0 };
  function step(dt = P.dt, waterLoad = 0, salineLoad = 0) {
    S.plasma += waterLoad * dt; S.plasma += salineLoad * dt;
    const total = S.icf + S.isf + S.plasma;
    const osmTarget = 290 * (25 + 12 + 3) / Math.max(total, 1e-6) * (1 + salineLoad * 0.1);
    S.osm += dt * (osmTarget - S.osm) / 2;
    /* osmotic equilibration across compartments */
    const shift = 0.05 * (290 - S.osm);
    S.icf = Math.max(1, S.icf + shift * dt);
    S.isf = Math.max(1, S.isf - shift * dt * 0.4);
    S.plasma = Math.max(0.5, S.plasma - shift * dt * 0.1);
    S.t += dt;
    return { icf: S.icf, isf: S.isf, plasma: S.plasma, osmolality: S.osm, totalBodyWater: S.icf + S.isf + S.plasma, t: S.t };
  }
  return { P, S, step };
}
export default { WATER, createBodyWater };
