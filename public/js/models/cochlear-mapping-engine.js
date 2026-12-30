/* Human Atlas — Greenwood tonotopic mapping (educational only).

   f(x) = A (10^(a (1 - x/L)) - k)  and its inverse x(f), plus the ERB-scale
   cochlear tuning Q_ERB(f) profile.  Units: Hz, m (or normalised position).
 */
export const COCHLEA_MAP = { A: 165.4, a: 2.1, k: 0.88, L: 0.035 };   // L in m

export function placeToFreq(x, p = COCHLEA_MAP) {
  return p.A * (Math.pow(10, p.a * (1 - x / p.L)) - p.k);
}

export function freqToPlace(f, p = COCHLEA_MAP) {
  const v = f / p.A + p.k;
  if (v <= 0) return p.L;
  return p.L * (1 - Math.log10(v) / p.a);
}

/* ERB-scale tuning quality factor Q_ERB(f) = f / ERB(f) */
export function qErb(f) {
  const erb = 24.7 * (4.37 * f / 1000 + 1);
  return f / erb;
}

export function createCochlearMap(opts = {}) {
  const P = Object.assign({}, COCHLEA_MAP, opts);
  function curve(n = 64) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const x = P.L * i / (n - 1);
      const f = placeToFreq(x, P);
      out.push({ x, f, Q: qErb(f) });
    }
    return out;
  }
  return { P, toFreq: (x) => placeToFreq(x, P), toPlace: (f) => freqToPlace(f, P), qErb, curve };
}

export default { COCHLEA_MAP, placeToFreq, freqToPlace, qErb, createCochlearMap };
