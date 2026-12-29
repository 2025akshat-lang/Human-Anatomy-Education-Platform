/* Human Atlas — cardiac re-entry circuit simulation (educational only).

   Mines' three prerequisites for circus-movement re-entry: an anatomical loop,
   unidirectional block, and a loop length exceeding the wavelength WL = CV * ERP.

   Mode 1: 1D closed ring of N coupled nodes (perimeter L mm, dx = L/N).
   Mode 2: dual-pathway AVNRT circuit (fast pathway: high CV, long ERP; slow
           pathway: low CV, short ERP).

   Local kinetics: Aliev–Panfilov two-variable excitable model with a periodic
   diffusive coupling term D (V_{i+1} - 2 V_i + V_{i-1}) / dx^2.
 */

export const REENTRY = {
  N: 200, L: 100,              // mm
  D: 0.05,                     // mm^2/ms
  a: 0.15, k: 8.0, eps0: 0.002, mu1: 0.2, mu2: 0.3,
  dt: 0.02,
};

export function createReentryRing(opts = {}) {
  const P = Object.assign({}, REENTRY, opts);
  const N = opts.N ?? P.N, L = opts.L ?? P.L;
  const dx = L / N;
  const dt = opts.dt ?? P.dt;
  const u = new Float32Array(N), v = new Float32Array(N);
  const u2 = new Float32Array(N);
  const stim = new Float32Array(N);
  let t = 0;

  const cfl = () => 0.15 * dx * dx / P.D;

  function step() {
    const h = Math.min(dt, cfl());
    for (let i = 0; i < N; i++) {
      const im = (i - 1 + N) % N, ip = (i + 1) % N;
      const c = u[i];
      const lap = (u[ip] - 2 * c + u[im]) / (dx * dx);
      const du = P.D * lap + P.k * c * (c - P.a) * (1 - c) - c * v[i] + stim[i];
      const dv = (P.eps0 + (P.mu1 * v[i]) / (c + P.mu2)) * (-v[i] - P.k * c * (c - P.a - 1));
      let nu = c + h * du, nv = v[i] + h * dv;
      if (!Number.isFinite(nu)) nu = 0;
      if (!Number.isFinite(nv)) nv = 0;
      u2[i] = Math.max(0, Math.min(1, nu));
      v[i] = Math.max(0, Math.min(5, nv));
    }
    u.set(u2);
    t += h;
    return h;
  }

  function stimulate(i0, i1, amp) { for (let i = i0; i < i1; i++) stim[((i % N) + N) % N] = amp; }
  function clearStimulus() { stim.fill(0); }

  /* count revolutions: activation (u > 0.5 rising) at the probe node */
  function countRevolutions(ms, probe = Math.floor(N / 2), dtStep) {
    const h = dtStep ?? dt;
    let count = 0, prev = u[probe] > 0.5;
    const steps = Math.round(ms / h);
    for (let k = 0; k < steps; k++) {
      step();
      const now = u[probe] > 0.5;
      if (now && !prev) count++;
      prev = now;
    }
    return count;
  }

  return { N, L, dx, u, v, stim, step, stimulate, clearStimulus, countRevolutions, cfl, t: () => t };
}

/* Dual-pathway AVNRT circuit: two parallel limbs of different CV and ERP */
export function createDualPathway(opts = {}) {
  const fast = { CV: 1.0, ERP: 320, length: 40 };
  const slow = { CV: 0.4, ERP: 220, length: 40 };
  const P = Object.assign({ fast, slow, dt: 0.02 }, opts);
  const ringF = createReentryRing({ N: 80, L: P.fast.length, D: 0.05 });
  const ringS = createReentryRing({ N: 80, L: P.slow.length, D: 0.05 });

  function step() { ringF.step(); ringS.step(); }
  return { fast: ringF, slow: ringS, step, P };
}

export default { REENTRY, createReentryRing, createDualPathway };
