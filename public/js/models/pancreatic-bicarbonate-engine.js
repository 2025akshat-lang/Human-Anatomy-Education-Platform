/* Human Atlas — pancreatic bicarbonate secretion (educational only).
   Secretin-driven CFTR / SLC26A6 ductal alkalinisation. Units: mmol/h, pmol. */
export const PANCREAS = { secretin: 0, cftr: 1, dt: 0.05 };
export function createPancreaticBicarbonate(opts = {}) {
  const P = Object.assign({}, PANCREAS, opts);
  const S = { hco3: 0.05, t: 0 };
  function step(dt = P.dt) {
    const target = 0.05 + 0.2 * P.secretin * P.cftr / (1 + P.secretin);
    S.hco3 += dt * (target - S.hco3) / 0.2;
    S.t += dt;
    return { bicarbonate: S.hco3, secretin: P.secretin, t: S.t };
  }
  return { P, S, step };
}
export default { PANCREAS, createPancreaticBicarbonate };
