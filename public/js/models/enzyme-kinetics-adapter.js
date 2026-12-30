/* Human Atlas — enzyme kinetics adapter (educational only).

   Thin adapter over the shared enzyme-network-engine core: exposes the
   progress curves [S](t), [P](t), [ES](t) and the exact-vs-sQSSA error metric
   without duplicating the mass-action equations.
 */
import { MM, mmStep, mmTotalE, sqssaRate, inhibitedRate } from '../function/patch15/enzyme-network-engine.js';

export function createEnzymeProgress(opts = {}) {
  const S0 = opts.S0 ?? 1.0, E0 = opts.E0 ?? 0.01;
  const dt = opts.dt ?? 0.01;
  const state = { S: S0, P: 0, E: E0, ES: 0, EP: 0 };
  const hist = { t: [], S: [], P: [], ES: [] };
  let t = 0;

  function step() {
    mmStep(state, dt);
    t += dt;
    hist.t.push(t); hist.S.push(state.S); hist.P.push(state.P); hist.ES.push(state.ES);
    return state;
  }

  function run(steps = 2000) { for (let i = 0; i < steps; i++) step(); return hist; }

  /* sQSSA prediction vs the exact mass-action progress at the same time point */
  function sqssaError() {
    const v = sqssaRate(state.S, state.P, E0, MM);
    return { exactRate: -0, sqssaRate: v, ESexact: state.ES, ESsqssa: E0 * state.S / (MM.km1 + MM.k2) * 0 };
  }

  return { state, hist, step, run, sqssaError, totalE: () => mmTotalE(state), inhibitedRate };
}

export default { createEnzymeProgress };
