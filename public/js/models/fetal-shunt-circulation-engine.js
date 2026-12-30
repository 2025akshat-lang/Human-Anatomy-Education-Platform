/* Human Atlas — fetal shunt circulation (educational only).
   Foramen ovale, ductus arteriosus and ductus venosus flow partitioning. Units: %. */
export const FETAL = { foramenOvale: 0.33, ductusArteriosus: 0.9, ductusVenosus: 0.5, closure: 0 };
export function createFetalShunts(opts = {}) {
  const P = Object.assign({}, FETAL, opts);
  const S = { fo: P.foramenOvale, da: P.ductusArteriosus, dv: P.ductusVenosus, t: 0 };
  function step(dt = 0.1) {
    const c = P.closure;
    S.fo = P.foramenOvale * (1 - c);
    S.da = P.ductusArteriosus * (1 - c);
    S.dv = P.ductusVenosus * (1 - c);
    S.t += dt;
    return { foramenOvale: S.fo, ductusArteriosus: S.da, ductusVenosus: S.dv, closure: c, t: S.t };
  }
  return { P, S, step, setClosure: (v) => { P.closure = v; } };
}
export default { FETAL, createFetalShunts };
