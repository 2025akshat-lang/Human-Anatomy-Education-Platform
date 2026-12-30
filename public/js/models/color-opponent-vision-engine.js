/* Human Atlas — colour-opponent vision (educational only).
   L/M/S cone excitations -> L-M, S-(L+M), L+M channels. */
export const COLOR = { wl: 550, lm: 0, sm: 0 };
/* cone sensitivity (simple log-gaussian spectral absorption proxies) */
export function coneSensitivity(wl) {
  const g = (c, s) => Math.exp(-Math.pow((wl - c) / s, 2));
  return { L: g(570, 40), M: g(540, 35), S: g(440, 30) };
}
export function createColorOpponent(opts = {}) {
  const P = Object.assign({}, COLOR, opts);
  const S = { wl: P.wl };
  function step(dt = 1) {
    const e = coneSensitivity(S.wl);
    return { L: e.L, M: e.M, S: e.S, redGreen: e.L - e.M, blueYellow: e.S - (e.L + e.M), luminance: e.L + e.M, wl: S.wl };
  }
  return { P, S, step, setWavelength: (w) => { S.wl = w; } };
}
export default { COLOR, coneSensitivity, createColorOpponent };
