/* Human Atlas — erythrocyte lifespan cohort model (educational only).
   Age-structured 120-day RBC cohort production and clearance. Units: days, 10^6/uL. */
export const RBC = { lifespan: 120, production: 2.0e6, cohorts: 120 };
export function createErythrocyteLifespan(opts = {}) {
  const P = Object.assign({}, RBC, opts);
  const cohorts = new Float64Array(P.cohorts).fill(P.production / P.cohorts);
  let day = 0;
  function step(dt = 1) {
    day += dt;
    /* shift the age cohorts one step per day */
    for (let i = P.cohorts - 1; i > 0; i--) cohorts[i] = cohorts[i - 1];
    cohorts[0] = P.production / P.cohorts;
    const dying = cohorts[P.cohorts - 1];
    let total = 0;
    for (let i = 0; i < P.cohorts; i++) total += cohorts[i];
    return { rbcMass: total, senescence: dying, day, reticulocyteFraction: cohorts[0] / Math.max(total, 1e-9) };
  }
  return { P, cohorts, step };
}
export default { RBC, createErythrocyteLifespan };
