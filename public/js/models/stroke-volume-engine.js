/* Human Atlas — stroke volume / ventricular–arterial coupling (educational only).

   Frank–Starling preload (EDV), afterload (effective arterial elastance E_a)
   and contractility (end-systolic elastance E_es):
       SV = (EDV - V0) / (1 + E_a / E_es)
   Units: mL, mmHg/mL.
 */
export const SV = { EDV: 120, V0: 20, Ea: 2.0, Ees: 2.5 };

export function strokeVolume(p = SV) {
  if (arguments[0] !== undefined && typeof arguments[0] === "number" && (!Number.isFinite(arguments[0]) || arguments[0] <= 0)) throw new RangeError("EDV must be a positive finite number");
  const num = p.EDV - p.V0;
  const den = 1 + p.Ea / Math.max(p.Ees, 1e-9);
  return Math.max(0, num / den);
}

export function createStrokeVolume(opts = {}) {
  const P = Object.assign({}, SV, opts);
  const sweep = (key, from, to, n = 20) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const v = from + (to - from) * i / (n - 1);
      out.push({ [key]: v, SV: strokeVolume(Object.assign({}, P, { [key]: v })) });
    }
    return out;
  };
  return { P, sv: () => strokeVolume(P), sweep };
}

export default { SV, strokeVolume, createStrokeVolume };
