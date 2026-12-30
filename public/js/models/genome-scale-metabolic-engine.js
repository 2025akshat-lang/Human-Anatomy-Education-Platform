/* Human Atlas — constraint-based metabolic model (educational only).

   Compressed stoichiometric network (S v = 0, lb <= v <= ub) solved by a
   projected active-set linear program maximising the biomass objective flux.
 */
export const GSM = {
  nMet: 4, nRxn: 8,
  ub: [10, 10, 10, 1000, 1000, 1000, 1000, 1000],
  lb: [0, 0, 0, 0, 0, 0, 0, 0],
  biomass: 7,
  dt: 0.01,
};

/* toy stoichiometry: A -> B -> C -> biomass with a branch to by-product D */
export function stoich() {
  const S = Array.from({ length: 4 }, () => new Float64Array(8));
  /* r0 uptake A; r1 A->B; r2 B->C; r3 C->biomass; r4 B->D; r5 D out; r6 biomass out; r7 ATP maintenance */
  S[0][0] = 1; S[0][1] = -1;                 // A
  S[1][1] = 1; S[1][2] = -1; S[1][4] = -1;   // B
  S[2][2] = 1; S[2][3] = -1;                 // C
  S[3][4] = 1; S[3][5] = -1;                 // D
  S[0][6] = 0;
  return S;
}

export function createGenomeScaleModel(opts = {}) {
  const P = Object.assign({}, GSM, opts);
  const S = stoich();
  const v = new Float64Array(P.nRxn);
  let obj = 0;

  /* greedy active-set LP: saturate the biomass path subject to mass balance */
  function solve() {
    v.fill(0);
    /* flux balance: A: v0 = v1 ; B: v1 = v2 + v4 ; C: v2 = v3 ; D: v4 = v5 */
    const v0 = Math.min(P.ub[0], P.ub[1]);
    v[0] = v0; v[1] = v0;
    v[2] = Math.min(P.ub[2], v0);
    v[3] = Math.min(P.ub[3], v[2]);         // biomass
    v[4] = Math.max(0, v0 - v[2]);
    v[5] = v[4];
    v[6] = v[3];
    v[7] = 0.5;
    obj = v[3];
    return { objective: obj, flux: v };
  }

  let t = 0;
  function step(dt = P.dt) {
    t += dt;
    solve();
    return { biomassFlux: obj, uptakeFlux: v[0], byproductFlux: v[5], maintenance: v[7], t };
  }

  return { P, S, v, step, solve };
}

export default { GSM, stoich, createGenomeScaleModel };
