/* Human Atlas — gut microbiome fermentation (educational only).
   Acetate / propionate / butyrate anaerobic stoichiometry. Units: mmol, h. */
export const MICROBIOME = { substrate: 100, acetate: 0, propionate: 0, butyrate: 0, dt: 0.05 };
export function createMicrobiomeFermentation(opts = {}) {
  const P = Object.assign({}, MICROBIOME, opts);
  const S = { substrate: P.substrate, acetate: 0, propionate: 0, butyrate: 0, t: 0 };
  function step(dt = P.dt) {
    const used = Math.min(S.substrate, 1.5 * dt);
    S.substrate -= used;
    S.acetate += used * 0.6;      // acetate-dominant stoichiometry
    S.propionate += used * 0.2;
    S.butyrate += used * 0.2;
    S.t += dt;
    return { substrate: S.substrate, acetate: S.acetate, propionate: S.propionate, butyrate: S.butyrate, t: S.t };
  }
  return { P, S, step };
}
export default { MICROBIOME, createMicrobiomeFermentation };
