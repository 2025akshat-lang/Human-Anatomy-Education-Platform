/* Human Atlas — thermoreceptor TRP firing curves (educational only).
   TRPV (warm) / TRPM (cold) firing-rate vs temperature. Units: deg C, Hz. */
export const TRP = { temp: 33, q10: 2.0 };
export function createThermoreceptor(opts = {}) {
  const P = Object.assign({}, TRP, opts);
  const S = { temp: P.temp };
  function step(dt = 1) {
    const warm = 1 / (1 + Math.exp(-(S.temp - 40) / 3));
    const cold = 1 / (1 + Math.exp((S.temp - 25) / 3));
    return { temp: S.temp, warmRate: 100 * warm, coldRate: 100 * cold, net: 100 * (warm - cold) };
  }
  return { P, S, step, setTemp: (v) => { S.temp = v; } };
}
export default { TRP, createThermoreceptor };
