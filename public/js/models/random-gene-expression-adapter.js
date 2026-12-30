/* Human Atlas — stochastic gene expression adapter (educational only).

   Thin adapter over the exact Gillespie SSA transcriptional-bursting core of
   multiscale-grn-engine.js (zero duplicated SSA code): exposes burst frequency,
   burst size, mRNA / protein Fano factor and the bimodal distribution.
 */
import { createPromoterSSA } from '../function/patch15/multiscale-grn-engine.js';

export function createGeneExpressionAdapter(opts = {}) {
  const ssa = createPromoterSSA(opts);
  const samples = opts.samples ?? 20000;

  function run() {
    for (let i = 0; i < samples; i++) ssa.step();
    return ssa;
  }

  function stats() {
    const m = ssa.hist.mRNA, pr = ssa.hist.protein;
    if (m.length < 10) return null;
    const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    const fano = (a) => { const mu = mean(a); return mu > 0 ? a.reduce((s, v) => s + (v - mu) ** 2, 0) / a.length / mu : 0; };
    /* burst statistics: mRNA jumps while the promoter is ON */
    let bursts = 0, burstTotal = 0, prev = 0;
    for (let i = 1; i < m.length; i++) {
      const d = m[i] - m[i - 1];
      if (d > 0) { bursts++; burstTotal += d; }
    }
    const meanM = mean(m);
    const bimodal = m.filter((v) => v === 0).length / m.length;   // fraction of zero-mRNA samples
    return { meanMRNA: meanM, meanProtein: mean(pr), fanoMRNA: fano(m), fanoProtein: fano(pr),
      burstCount: bursts, meanBurstSize: bursts ? burstTotal / bursts : 0,
      burstFrequency: bursts / Math.max(ssa.st.t, 1e-9), zeroFraction: bimodal };
  }

  return { ssa, run, stats, fano: ssa.fano };
}

export default { createGeneExpressionAdapter };
