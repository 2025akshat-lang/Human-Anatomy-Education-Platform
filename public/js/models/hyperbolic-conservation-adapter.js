/* Human Atlas — hyperbolic conservation adapter (educational only).

   Thin adapter reusing fvm-solver-engine.js (zero duplicate equations)
   exposing the total mass conservation drift and the shock-front speed.
 */
import { createFVM } from './fvm-solver-engine.js';

export function createHyperbolicAdapter(opts = {}) {
  const core = createFVM(opts);
  let t = 0;

  function step(dt = 0.01) {
    t += dt;
    const r = core.run('tvd');
    /* shock-front position: the first cell where the profile crosses 0.5 */
    const u = r.u;
    let front = 0;
    for (let i = 0; i < u.length; i++) if (u[i] > 0.5) { front = i * (core.P.L / (core.P.N - 1)); break; }
    return { massDrift: r.conservationDrift, shockPosition: front, shockSpeed: front / Math.max(core.P.T, 1e-9), mass0: r.mass0, mass1: r.mass1, t };
  }

  return { core, step };
}

export default { createHyperbolicAdapter };
