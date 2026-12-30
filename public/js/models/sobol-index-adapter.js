/* Human Atlas — Sobol index adapter (educational only).

   Thin adapter over sensitivity-analysis-engine.js (zero duplicate Saltelli
   code) exposing first-order S_i and total-effect S_Ti convergence traces.
 */
import { sobolIndices } from './sensitivity-analysis-engine.js';

export function createSobolAdapter(opts = {}) {
  const bounds = opts.bounds ?? [[0.4, 1.6], [0.6, 1.4]];
  const model = opts.model ?? ((p) => p[0] * p[1] + 0.3 * p[0]);
  const sizes = opts.sizes ?? [32, 64, 128, 256];
  const trace = [];

  function convergence() {
    trace.length = 0;
    for (const n of sizes) {
      const r = sobolIndices(model, bounds, n, opts.seed ?? 12345);
      trace.push({ n, S1: Array.from(r.S1), ST: Array.from(r.ST) });
    }
    return trace;
  }

  function step(dt = 0.01) {
    if (!trace.length) convergence();
    const last = trace[trace.length - 1];
    return { n: last.n, S1_0: last.S1[0], S1_1: last.S1[1], ST_0: last.ST[0], ST_1: last.ST[1] };
  }

  return { P: { bounds }, step, convergence, trace };
}

export default { createSobolAdapter };
