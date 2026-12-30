/* Human Atlas — PCE surrogate adapter (educational only).

   Thin adapter over uncertainty-quantification-engine.js (zero duplicate PCE
   code) exposing orthogonal polynomial coefficients and variance
   decomposition for a synthetic organ-response model.
 */
import { pceUniform, sobolFirstOrder, bands, lhs } from './uncertainty-quantification-engine.js';

export function createPCESurrogate(opts = {}) {
  const order = opts.order ?? 3;
  const model = opts.model ?? ((u) => 2 + 0.5 * u + 0.25 * u * u);

  function coefficients() {
    const r = pceUniform(model, order);
    return { mean: r.mean, variance: r.variance, sd: Math.sqrt(Math.max(r.variance, 0)), nodes: r.nodes, values: r.values };
  }

  function varianceDecomposition(dims = [{ lo: -1, hi: 1 }, { lo: -1, hi: 1 }]) {
    const ys = lhs((a, b) => model(a + 0.3 * b), dims, 64);
    const b = bands(ys);
    const S = sobolFirstOrder((a, b) => model(a + 0.3 * b), dims, 64);
    return { mean: b.mean, sd: b.sd, sobol: S };
  }

  function step(dt = 0.01) {
    const c = coefficients();
    return { mean: c.mean, variance: c.variance, sd: c.sd };
  }

  return { P: { order }, step, coefficients, varianceDecomposition };
}

export default { createPCESurrogate };
