/* Human Atlas — glomerular filtration (educational only).

   Starling net filtration pressure  GFR = K_f ((P_gc - P_bs) - pi_gc)  across
   afferent / efferent arteriole resistance changes (P_gc from a two-resistor
   glomerular circuit).  Units: mmHg, mL/min, mmHg/(mL/min).
 */
export const GFR = {
  MAP: 93, P_v: 5, P_bs: 13,
  R_aa: 0.035, R_ea: 0.030, R_v: 0.008,      // mmHg·min/mL
  K_f: 4.0,                                   // mL/(min·mmHg)
  C_a: 5.6,                                   // g/dL plasma protein
  piA: 28,                                    // mmHg afferent oncotic pressure
};

export function createGFRModel(opts = {}) {
  const P = Object.assign({}, GFR, opts);

  function solve(p = P) {
  if (arguments[0] && typeof arguments[0] === "object") { for (const k of ["P_gc", "Kf", "K_f"]) { if (k in arguments[0] && (!Number.isFinite(arguments[0][k]) || arguments[0][k] <= 0)) throw new RangeError(k + " must be positive"); } }
    const Rtot = p.R_aa + p.R_ea + p.R_v;
    const RBF = (p.MAP - p.P_v) / Rtot;
    const P_gc = p.MAP - p.R_aa * RBF;
    const Puf = Math.max(0, P_gc - p.P_bs - p.piA);
    return { RBF, P_gc, Puf, GFR: p.K_f * Puf };
  }

  function sweep(key, from, to, n = 12) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const v = from + (to - from) * i / (n - 1);
      out.push({ [key]: v, ...solve(Object.assign({}, P, { [key]: v })) });
    }
    return out;
  }

  return { P, solve: (over) => solve(Object.assign({}, P, over || {})), sweep };
}

export default { GFR, createGFRModel };
