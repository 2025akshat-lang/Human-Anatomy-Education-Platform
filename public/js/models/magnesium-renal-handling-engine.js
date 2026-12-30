/* Human Atlas — renal magnesium handling (educational only).
   Paracellular TAL claudin + TRPM6 DCT reabsorption. Units: mmol/L, %. */
export const MG = { plasma: 0.85, filtered: 0.85, reabsorbed: 0.8, dt: 0.1 };
export function createMagnesiumHandling(opts = {}) {
  const P = Object.assign({}, MG, opts);
  const S = { plasma: P.plasma, tal: 0.65, dct: 0.1, t: 0 };
  function step(dt = P.dt) {
    const load = 0.12 * S.plasma;
    const tal = load * S.tal, dct = load * S.dct * (1 - 0.5 * Math.max(0, S.plasma - 1.0));
    const excreted = Math.max(0, load - tal - dct);
    S.plasma += dt * (0.012 - excreted);
    S.plasma = Math.max(0.3, S.plasma);
    S.t += dt;
    return { plasmaMg: S.plasma, fractionalExcretion: excreted / Math.max(load, 1e-9), talReabsorption: tal, dctReabsorption: dct, t: S.t };
  }
  return { P, S, step };
}
export default { MG, createMagnesiumHandling };
