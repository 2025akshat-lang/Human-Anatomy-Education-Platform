/* Human Atlas — global sensitivity adapter (educational only).

   Thin adapter over sensitivity-analysis-engine.js (zero duplicate sampling
   code) exposing parameter ranking and interaction indices.
 */
import { sobolIndices, localSensitivity } from './sensitivity-analysis-engine.js';

export function createGlobalSensitivity(opts = {}) {
  const bounds = opts.bounds ?? [[0.5, 1.5], [0.8, 1.2], [0.2, 0.6]];
  const model = opts.model ?? ((p) => p[0] * 1.5 + p[1] * 0.7 + p[2] * p[0] * 0.4);
  const n = opts.n ?? 128;

  function ranking() {
    const r = sobolIndices(model, bounds, n, opts.seed ?? 12345);
    const idx = Array.from({ length: bounds.length }, (_, i) => i)
      .sort((a, b) => r.ST[b] - r.ST[a]);
    const interaction = Array.from({ length: bounds.length }, (_, i) => Math.max(0, r.ST[i] - r.S1[i]));
    return { S1: r.S1, ST: r.ST, order: idx, interaction, mean: r.mean, variance: r.variance };
  }

  function step(dt = 0.01) {
    const r = ranking();
    return { topParameter: r.order[0], topS1: r.S1[r.order[0]], topST: r.ST[r.order[0]], interaction: r.interaction[r.order[0]] };
  }

  return { P: { bounds, n }, step, ranking, localSensitivity: (p) => localSensitivity(model, p) };
}

export default { createGlobalSensitivity };
