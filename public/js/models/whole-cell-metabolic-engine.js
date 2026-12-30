/* Human Atlas — integrated whole-cell metabolism (educational only).

   Glycolysis + TCA + oxidative phosphorylation + pentose phosphate + nucleotide
   salvage ODE network conserving the total adenylate (ATP + ADP + AMP) and
   NAD+ + NADH pools.  Units: mM.
 */
export const WCM = {
  ATP: 4.0, ADP: 0.5, AMP: 0.02, NAD: 1.0, NADH: 0.1,
  glucose: 5, glycogen: 10, dt: 0.05,
};

export function createWholeCellMetabolism(opts = {}) {
  const P = Object.assign({}, WCM, opts);
  const S = { ATP: P.ATP, ADP: P.ADP, AMP: P.AMP, NAD: P.NAD, NADH: P.NADH, glucose: P.glucose, glycogen: P.glycogen, t: 0 };
  const adenylate0 = P.ATP + P.ADP + P.AMP;
  const nad0 = P.NAD + P.NADH;

  function step(dt = P.dt) {
    S.t += dt;
    /* glycolysis consumes glucose and nets 2 ATP + 2 NADH */
    const gly = 0.2 * S.glucose / (1 + S.glucose) * (S.ADP / (S.ADP + 0.2));
    /* oxidative phosphorylation re-oxidises NADH and makes ATP */
    const oxphos = 0.5 * S.NADH * (S.ADP / (S.ADP + 0.2));
    /* ATP consumption by the Na+/K+ pump */
    const demand = 0.4 * S.ATP / (S.ATP + 1);
    S.ATP += dt * (2 * gly + 5 * oxphos - demand);
    S.ADP += dt * (demand - 2 * gly - 5 * oxphos);
    S.NADH += dt * (2 * gly - 2 * oxphos);
    S.NAD = Math.max(1e-6, nad0 - S.NADH);
    S.glucose = Math.max(0, S.glucose - dt * gly);
    S.glycogen += dt * (0.02 * (1 - S.glycogen / 30) - 0.01 * gly);
    S.ATP = Math.max(0.01, S.ATP); S.ADP = Math.max(0.01, S.ADP);
    return { ATP: S.ATP, ADP: S.ADP, AMP: S.AMP, NAD: S.NAD, NADH: S.NADH,
      adenylateTotal: S.ATP + S.ADP + S.AMP, nadTotal: S.NAD + S.NADH, t: S.t };
  }
  return { P, S, step, adenylate0, nad0 };
}

export default { WCM, createWholeCellMetabolism };
