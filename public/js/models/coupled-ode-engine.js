/* Human Atlas — coupled ODE system runner (educational only).

   Modular vector ODE system runner with arbitrary named state channels,
   event / zero-crossing detection (bisection localisation) and phase-space
   projection.
 */
export function createCoupledODE(opts = {}) {
  const names = opts.names ?? ['x', 'y'];
  const rhs = opts.rhs ?? ((t, s) => [s[1], -s[0]]);
  const dt = opts.dt ?? 0.01;
  let state = Float64Array.from(opts.y0 ?? new Array(names.length).fill(0));
  let t = 0;
  const history = [];
  const events = [];

  function rk4(s, tt, h) {
    const k1 = rhs(tt, s);
    const k2 = rhs(tt + h / 2, s.map((v, i) => v + h / 2 * k1[i]));
    const k3 = rhs(tt + h / 2, s.map((v, i) => v + h / 2 * k2[i]));
    const k4 = rhs(tt + h, s.map((v, i) => v + h * k3[i]));
    return s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }

  function step(h = dt, eventFn = null) {
    const prev = state;
    const next = rk4(state, t, h);
    if (eventFn) {
      const g0 = eventFn(prev, t), g1 = eventFn(next, t + h);
      if (g0 * g1 < 0) {
        /* bisection localisation of the zero crossing */
        let lo = 0, hi = h;
        for (let i = 0; i < 30; i++) {
          const mid = (lo + hi) / 2;
          const sm = rk4(state, t, mid);
          if (eventFn(sm, t + mid) * g0 < 0) hi = mid; else lo = mid;
        }
        events.push({ t: t + hi, state: Array.from(rk4(state, t, hi)) });
      }
    }
    state = next; t += h;
    history.push({ t, state: Array.from(state) });
    return state;
  }

  function run(T, eventFn = null) {
    while (t < T) step(dt, eventFn);
    return history;
  }

  const channel = (name) => { const i = names.indexOf(name); return history.map((h) => h.state[i]); };
  const phaseSpace = (a, b) => history.map((h) => [h.state[names.indexOf(a)], h.state[names.indexOf(b)]]);

  return { names, get state() { return state; }, get t() { return t; }, step, run, history, events, channel, phaseSpace };
}

export default { createCoupledODE };
