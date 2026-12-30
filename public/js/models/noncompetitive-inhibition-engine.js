/* Human Atlas — non-competitive and mixed inhibition (educational only).

   Pure non-competitive: V_max' = V_max / (1 + [I]/Ki') with Km unchanged.
   Mixed (alpha, alpha'): both V_max and Km modified.  Live Eadie–Hofstee and
   Lineweaver–Burk plot arrays.  Units: mM, mM/s.
 */
export const NCI = { Vmax: 10, Km: 2, Ki: 1, alpha: 1, alphaPrime: 1 };

export function ncRate(S, I, p = NCI) {
  const VmaxApp = p.Vmax / (1 + (I / p.Ki) / p.alphaPrime);
  const KmApp = p.Km * (1 + I / p.Ki) / (1 + (I / p.Ki) / p.alphaPrime) * p.alpha;
  return VmaxApp * S / (KmApp + S);
}

export function eadieHofstee(p = NCI, I = 0, Sarr = [0.2, 0.5, 1, 2, 5, 10]) {
  return Sarr.map((S) => { const v = ncRate(S, I, p); return { v, vOverS: v / S }; });
}

export function lineweaverBurk(p = NCI, I = 0, Sarr = [0.2, 0.5, 1, 2, 5, 10]) {
  return Sarr.map((S) => ({ invS: 1 / S, invV: 1 / ncRate(S, I, p) }));
}

export function createNonCompetitive(opts = {}) {
  const P = Object.assign({}, NCI, opts);
  return { P, rate: (S, I) => ncRate(S, I, P), eadieHofstee: (I) => eadieHofstee(P, I), lineweaverBurk: (I) => lineweaverBurk(P, I) };
}

export default { NCI, ncRate, eadieHofstee, lineweaverBurk, createNonCompetitive };
