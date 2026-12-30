/* Human Atlas — brain synchrony adapter (educational only).

   Thin adapter reusing kuramoto-engine.js and whole-brain-network-engine.js
   (zero duplicate equations) exposing the order parameter R(t) and a
   metastability index.
 */
import { createKuramoto } from '../function/patch15/kuramoto-engine.js';
import { createWholeBrainNetwork } from './whole-brain-network-engine.js';

export function createBrainSyncAdapter(opts = {}) {
  const kuramoto = createKuramoto({});
  const wbn = createWholeBrainNetwork({ T: 0.2, dt: 0.002 });
  const Rhist = [];
  let t = 0;

  function step(dt = 0.01) {
    t += dt;
    if (typeof kuramoto.step === 'function') kuramoto.step(dt);
    const op = typeof kuramoto.orderParameter === 'function' ? kuramoto.orderParameter() : { R: 0, psi: 0 };
    Rhist.push(op.R);
    if (Rhist.length > 200) Rhist.shift();
    /* metastability: variance of R over the sliding window */
    const m = Rhist.reduce((a, b) => a + b, 0) / Rhist.length;
    const v = Rhist.reduce((a, b) => a + (b - m) ** 2, 0) / Rhist.length;
    /* whole-brain mean firing rate as a second coupling channel */
    if (typeof wbn.step === 'function') wbn.step();
    const meanRate = wbn.rate ? wbn.rate.reduce((a, b) => a + b, 0) / wbn.rate.length : 0;
    return { orderParameter: op.R, meanPhase: op.psi, metastability: Math.sqrt(v), meanFiringRate: meanRate, t };
  }

  return { kuramoto, wbn, step };
}

export default { createBrainSyncAdapter };
