/* Human Atlas — competitive inhibition (educational only).

   Apparent Km' = Km (1 + [I]/Ki) with unchanged V_max; live Lineweaver–Burk
   and Dixon plot arrays.  Units: mM, mM/s.
 */
export const CI = { Vmax: 10, Km: 2, Ki: 1 };

export function compRate(S, I, p = CI) {
  const KmApp = p.Km * (1 + I / p.Ki);
  return p.Vmax * S / (KmApp + S);
}

export function lineweaverBurk(p = CI, I = 0, Sarr = [0.2, 0.5, 1, 2, 5, 10]) {
  return Sarr.map((S) => ({ invS: 1 / S, invV: 1 / compRate(S, I, p) }));
}

export function dixon(p = CI, Sarr = [1, 2, 5], Iarr = [0, 0.5, 1, 2, 4]) {
  const rows = [];
  for (const S of Sarr) {
    for (const I of Iarr) rows.push({ I, S, invV: 1 / compRate(S, I, p) });
  }
  return rows;
}

export function createCompetitive(opts = {}) {
  const P = Object.assign({}, CI, opts);
  return { P, rate: (S, I) => compRate(S, I, P), kmApp: (I) => P.Km * (1 + I / P.Ki),
    lineweaverBurk: (I) => lineweaverBurk(P, I), dixon: () => dixon(P) };
}

export default { CI, compRate, lineweaverBurk, dixon, createCompetitive };
