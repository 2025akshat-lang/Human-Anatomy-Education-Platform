/* Human Atlas — coupled cardiac relaxation oscillators (educational only).

   1D/2D lattice of coupled van der Pol / FitzHugh–Nagumo relaxation
   oscillators modelling pacemaker dominance, phase locking and ectopic focus
   entrainment.
 */
export const CCO = { N: 32, coupling: 0.05, dt: 0.01, a: 0.7, b: 0.8, eps: 0.08, stimulus: 0 };

export function createCoupledOscillators(opts = {}) {
  const P = Object.assign({}, CCO, opts);
  const N = P.N;
  const v = new Float64Array(N * N).fill(-1.2), w = new Float64Array(N * N).fill(-0.5);
  /* ectopic focus: a small patch of faster oscillators */
  const focus = Math.floor(N / 2) + Math.floor(N / 2) * N;
  const S = { t: 0, meanV: -1.2, activeCells: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    const nv = Float64Array.from(v), nw = Float64Array.from(w);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const lap = (v[(y * N + (x + 1) % N)] + v[(y * N + (x - 1 + N) % N)] + v[((y + 1) % N) * N + x] + v[((y - 1 + N) % N) * N + x] - 4 * v[i]);
      const eps = i === focus ? P.eps * 2 : P.eps;
      const dv = (v[i] - v[i] ** 3 / 3 - w[i]) + P.coupling * lap + P.stimulus;
      const dw = eps * (v[i] + P.a - P.b * w[i]);
      nv[i] = v[i] + dt * dv; nw[i] = w[i] + dt * dw;
      if (!Number.isFinite(nv[i])) nv[i] = -1.2;
    }
    v.set(nv); w.set(nw);
    let m = 0, act = 0;
    for (let i = 0; i < v.length; i++) { m += v[i]; if (v[i] > 0) act++; }
    S.meanV = m / v.length; S.activeCells = act;
    return { meanPotential: S.meanV, activeFraction: act / v.length, focusValue: v[focus], t: S.t };
  }

  return { P, v, w, S, step };
}

export default { CCO, createCoupledOscillators };
