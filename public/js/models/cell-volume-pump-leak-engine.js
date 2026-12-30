/* Human Atlas — cell volume pump–leak balance (educational only).
   Tosteson–Hoffman Donnan impermeant-anion osmotic volume balance. Units: um^3, mOsm. */
export const VOLUME = { volume: 1000, osmIn: 290, osmOut: 290, naK: 1, dt: 0.05 };
export function createCellVolume(opts = {}) {
  const P = Object.assign({}, VOLUME, opts);
  const S = { volume: P.volume, t: 0 };
  function step(dt = P.dt) {
    const nIn = P.osmIn * 1000 / S.volume;             // impermeant solute concentration
    const waterFlux = 0.05 * (P.osmOut - nIn);
    S.volume += dt * waterFlux * S.volume * 0.01;
    S.volume = Math.max(200, Math.min(3000, S.volume));
    S.t += dt;
    return { volume: S.volume, intracellularOsmolality: nIn, waterFlux, t: S.t };
  }
  return { P, S, step };
}
export default { VOLUME, createCellVolume };
