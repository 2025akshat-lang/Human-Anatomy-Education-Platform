/* Human Atlas — vasopressin osmostat (educational only).
   Hypothalamic osmoreceptor threshold vs baroreceptor ADH release. Units: mOsm/kg, pg/mL. */
export const AVP = { osm: 285, adh: 2, threshold: 280, gain: 0.6, volume: 1.0, dt: 0.1 };
export function createVasopressinOsmostat(opts = {}) {
  const P = Object.assign({}, AVP, opts);
  const S = { osm: P.osm, adh: P.adh, t: 0 };
  function step(dt = P.dt) {
    const osmotic = Math.max(0, S.osm - P.threshold) * P.gain;
    const baro = Math.max(0, 1 - P.volume) * 5;
    S.adh += dt * (osmotic + baro - S.adh) / 0.5;
    S.adh = Math.max(0, S.adh);
    S.t += dt;
    return { osmolality: S.osm, vasopressin: S.adh, t: S.t };
  }
  return { P, S, step };
}
export default { AVP, createVasopressinOsmostat };
