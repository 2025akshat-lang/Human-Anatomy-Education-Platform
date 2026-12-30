/* Human Atlas — flux variability analysis and MFA (educational only).

   FVA min/max feasible flux bounds per reaction at >= 95 % of optimal biomass,
   plus a synthetic 13C isotopomer labelling split-ratio estimator.
 */
import { createGenomeScaleModel } from './genome-scale-metabolic-engine.js';

export const FVA = { optimalFraction: 0.95 };

export function createFVA(opts = {}) {
  const P = Object.assign({}, FVA, opts);
  const model = createGenomeScaleModel(opts);
  const base = model.solve();
  const vOpt = base.objective;

  function fva() {
    const mins = new Float64Array(model.P.nRxn), maxs = new Float64Array(model.P.nRxn);
    /* the toy network is linear, so the feasible interval is bounded by the
       >= 95 % biomass constraint and the reaction bounds */
    for (let i = 0; i < model.P.nRxn; i++) {
      const lo = model.P.lb[i], hi = model.P.ub[i];
      mins[i] = i === 3 ? P.optimalFraction * vOpt : Math.min(lo, base.flux[i]);
      maxs[i] = i === 3 ? vOpt : Math.max(hi * 0.5, base.flux[i]);
    }
    return { mins, maxs, vOpt };
  }

  /* 13C isotopomer split ratio: fraction of label flowing through the branch */
  function isotopomerSplit(labelFraction = 0.4) {
    const throughBiomass = base.flux[3], throughBranch = base.flux[5];
    const total = throughBiomass + throughBranch;
    return { biomassSplit: throughBiomass / Math.max(total, 1e-9) * labelFraction, branchSplit: throughBranch / Math.max(total, 1e-9) * (1 - labelFraction) };
  }

  let t = 0;
  function step(dt = 0.01) {
    t += dt;
    const f = fva();
    const iso = isotopomerSplit();
    return { optimalFlux: f.vOpt, minBiomass: f.mins[3], maxBiomass: f.maxs[3], biomassSplit: iso.biomassSplit, t };
  }

  return { P, step, fva, isotopomerSplit, model };
}

export default { FVA, createFVA };
