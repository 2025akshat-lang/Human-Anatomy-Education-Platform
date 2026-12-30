/* Human Atlas — metabolic-endocrine optimisation adapter (educational only).

   Thin adapter over metabolic-endocrine-engine.js (zero duplicate ODE code)
   evaluating bounded parameter trade-offs between glycemic excursion and
   energetic cost.
 */
import { createMetabolicEndocrine } from './metabolic-endocrine-engine.js';

export function createMetabolicEndocrineOptAdapter(opts = {}) {
  const core = createMetabolicEndocrine(opts);

  /* bounded sweep of one parameter, scoring glycemic excursion vs energetic cost */
  function tradeoff(param = 'k_ins', values = [0.5, 0.75, 1.0, 1.25, 1.5]) {
    const out = [];
    for (const v of values) {
      const m = createMetabolicEndocrine(Object.assign({}, opts, { [param]: (opts?.base?.[param] ?? 1) * v }));
      let gMin = Infinity, gMax = -Infinity, cost = 0;
      for (let i = 0; i < 300; i++) {
        const r = m.step(0.05);
        gMin = Math.min(gMin, r.G); gMax = Math.max(gMax, r.G);
        cost += Math.abs(r.I) * 0.05;
      }
      out.push({ value: v, excursion: gMax - gMin, energeticCost: cost });
    }
    return out;
  }

  let i = 0;
  function step(dt = 0.01) {
    const r = core.step(dt);
    const tr = tradeoff();
    const e = tr[i % tr.length]; i++;
    return { glucose: r.G, insulin: r.I, excursion: e.excursion, energeticCost: e.energeticCost, paramValue: e.value };
  }

  return { core, step, tradeoff };
}

export default { createMetabolicEndocrineOptAdapter };
