/* Human Atlas — blood glucose adapter (educational only).

   Thin adapter over the shared glucose-insulin-engine core that links the oral
   glucose absorption model and the biphasic insulin response model for
   meal / fasting curves.  No new glucose kinetics are defined here.
 */
import { createGlucoseInsulin, GI } from '../function/patch15/glucose-insulin-engine.js';
import { createGlucoseAbsorption } from './glucose-absorption-engine.js';
import { createInsulinResponse } from './insulin-response-engine.js';

export function createBloodGlucoseModel(opts = {}) {
  const core = createGlucoseInsulin(opts.core || {});
  const absorb = createGlucoseAbsorption(opts.absorb || {});
  const insulin = createInsulinResponse(opts.insulin || {});
  const dt = opts.dt ?? 0.5;
  const trace = { t: [], G: [], I: [], Ra: [] };
  let t = 0;

  function step() {
    const a = absorb.step(dt);
    const ir = insulin.step(core.S.G, dt);
    const s = core.step({ Ra: a.Ra * 10, uExo: 0 });
    t += dt;
    trace.t.push(t); trace.G.push(s.G); trace.I.push(s.I); trace.Ra.push(a.Ra);
    return s;
  }

  function meal(minutes = 180) {
    const n = Math.round(minutes / dt);
    for (let i = 0; i < n; i++) step();
    return trace;
  }

  return { core, absorb, insulin, trace, step, meal, GI };
}

export default { createBloodGlucoseModel };
