/* Human Atlas — coupled organ UQ adapter (educational only).

   Thin adapter over uncertainty-quantification-engine.js paired with
   full-body-physiome-engine.js (zero duplicate UQ code) exposing the output
   variance shares across organs.
 */
import { lhs, bands, sobolFirstOrder } from './uncertainty-quantification-engine.js';
import { createFullBodyPhysiome } from './full-body-physiome-engine.js';

export function createCoupledOrganUQ(opts = {}) {
  const dims = opts.dims ?? [{ lo: 0.8, hi: 1.2 }, { lo: 0.9, hi: 1.1 }];

  function organResponse(cardiacScale, vascularScale) {
    const ph = createFullBodyPhysiome({});
    let last = null;
    for (let i = 0; i < 200; i++) last = ph.step(0.05 * cardiacScale);
    const S = last || ph.S;
    return { heart: Math.abs(S.HR ?? 70) * cardiacScale, vessels: Math.abs(S.MAP ?? 90) * vascularScale };
  }

  function varianceShares() {
    const ys = lhs((a, b) => organResponse(a, b).vessels, dims, 32);
    const b = bands(ys);
    const S = sobolFirstOrder((a, b2) => organResponse(a, b2).vessels, dims, 32);
    return { mean: b.mean, sd: b.sd, sobol: S };
  }

  function step(dt = 0.01) {
    const r = varianceShares();
    return { meanVascular: r.mean, sdVascular: r.sd, sobol0: r.sobol[0], sobol1: r.sobol[1] };
  }

  return { P: { dims }, step, organResponse, varianceShares };
}

export default { createCoupledOrganUQ };
