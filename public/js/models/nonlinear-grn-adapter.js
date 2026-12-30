/* Human Atlas — nonlinear gene-regulatory network adapter (educational only).

   Thin adapter over multiscale-grn-engine.js (zero duplicate GRN code)
   exposing toggle-switch and repressilator phase-portrait channels.
 */
import { toggleStep, toggleRun, repressilatorStep, repressilatorRun, hill } from '../function/patch15/multiscale-grn-engine.js';

export function createNonlinearGRNAdapter(opts = {}) {
  const p = opts.p ?? {};
  let u = opts.u0 ?? 2.0, v = opts.v0 ?? 0.5;
  /* repressilator state = [m1, m2, m3, p1, p2, p3] */
  let rep = [1.0, 0.5, 0.2, 1.0, 0.5, 0.2];
  let t = 0;

  function step(dt = 0.01) {
    t += dt;
    const r = toggleStep(u, v, dt, p);
    u = r.u ?? r[0] ?? u;
    v = r.v ?? r[1] ?? v;
    const rr = repressilatorStep(rep, dt, p);
    rep = rr.s ?? rr;
    return { toggleU: u, toggleV: v, repressilatorP1: rep[3], repressilatorP2: rep[4], repressilatorP3: rep[5], hill: hill(u, 1, 2), t };
  }

  return { step, get u() { return u; }, get v() { return v; }, toggleRun, repressilatorRun };
}

export default { createNonlinearGRNAdapter };
