/* Human Atlas — unified PDE benchmark hub (educational only).

   Lightweight dispatcher: runs identical initial / boundary problems across
   the fdm, fvm, fem, spectral and lbm engines side by side and compares
   runtime, conservation drift and L2 error.
 */
import { createFDM } from './fdm-solver-engine.js';
import { createFVM } from './fvm-solver-engine.js';
import { solve1D } from './fem-solver-engine.js';
import { createSpectral } from './spectral-method-engine.js';
import { createLBM } from './lbm-solver-engine.js';

export function runBenchmark(engines = ['fdm', 'fvm', 'fem', 'spectral', 'lbm'], opts = {}) {
  const results = [];
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  for (const name of engines) {
    const t0 = now();
    let out = null, err = null, drift = null;
    try {
      if (name === 'fdm') { const s = createFDM(opts.fdm || {}).run('central2'); out = s.u; err = s.l2error; }
      else if (name === 'fvm') { const s = createFVM(opts.fvm || {}).run('tvd'); out = s.u; drift = s.conservationDrift; }
      else if (name === 'fem') { const s = solve1D(opts.fem || {}); out = s.u; }
      else if (name === 'spectral') { const s = createSpectral(opts.spectral || {}).convergence(); out = s; err = s[s.length - 1].maxError; }
      else if (name === 'lbm') { const s = createLBM(opts.lbm || {}).run(); out = s.ux; }
    } catch (e) { err = NaN; }
    results.push({ engine: name, ms: now() - t0, l2error: err, conservationDrift: drift, ok: out != null });
  }
  return results;
}

export function summary(results) {
  return results.map((r) => `${r.engine}: ${r.ms.toFixed(1)} ms${r.l2error != null ? `, L2 ${Number(r.l2error).toExponential(2)}` : ''}${r.conservationDrift != null ? `, drift ${Number(r.conservationDrift).toExponential(2)}` : ''}`).join('\n');
}

export default { runBenchmark, summary };
