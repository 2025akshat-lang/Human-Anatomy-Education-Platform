/* Human Atlas — middle-ear ossicle transformer (educational only).
   Malleus–incus lever + area-ratio impedance matching. Units: Pa, m^2. */
export const OSSICLE = { areaRatio: 17, leverRatio: 1.3, P_in: 1e-3, stapes: 1.0 };
export function createOssicleTransformer(opts = {}) {
  const P = Object.assign({}, OSSICLE, opts);
  function step() {
    const pressureGain = P.areaRatio * P.leverRatio;
    const Pout = P.P_in * pressureGain;
    const impedanceGain = pressureGain;
    return { pressureGain, stapesPressure: Pout, impedanceMatch: impedanceGain, reflected: P.P_in - Pout / 1000 };
  }
  return { P, step };
}
export default { OSSICLE, createOssicleTransformer };
