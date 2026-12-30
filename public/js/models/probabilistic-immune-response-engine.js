/* Human Atlas — stochastic immune response (educational only).

   Continuous-time Markov jump process over antigen (A), effector (E) and
   memory (M) populations: clearance vs chronic persistence thresholds and the
   secondary memory response speed-up.  Units: cell counts, days.
 */
export const IMMUNE = {
  A0: 50, E0: 5, M0: 0,
  kProlif: 0.8,        // effector proliferation per antigen (1/day)
  kKill: 0.05,         // antigen kill rate per effector (1/day)
  kRecruit: 0.2,       // effector recruitment from antigen
  kDecay: 0.15,        // effector decay
  kMemory: 0.05,       // effector -> memory conversion
  kRecall: 0.4,        // memory -> effector on re-exposure
  dt: 0.05,            // day
  T: 60,
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Poisson jump: at most one event per reaction per step */
function poissonEvent(rate, dt, rng) {
  const lam = rate * dt;
  return rng() < lam ? 1 : 0;
}

export function createImmuneResponse(opts = {}) {
  const P = Object.assign({}, IMMUNE, opts);
  const rng = mulberry32(P.seed);
  const S = { A: P.A0, E: P.E0, M: P.M0, t: 0 };

  function step(dt = P.dt) {
    const prolif = poissonEvent(P.kProlif * S.A * S.E / (1 + S.A), dt, rng);
    const recruit = poissonEvent(P.kRecruit * S.A, dt, rng);
    const kill = poissonEvent(P.kKill * S.E * S.A, dt, rng);
    const decay = poissonEvent(P.kDecay * S.E, dt, rng);
    const mem = poissonEvent(P.kMemory * S.E, dt, rng);
    S.E = Math.max(0, S.E + prolif + recruit - decay - mem);
    S.A = Math.max(0, S.A - kill);
    S.M = Math.max(0, S.M + mem);
    if (S.A > 0) S.E += poissonEvent(P.kRecall * S.M * 0.01, dt, rng);
    S.t += dt;
    return S;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) step();
    return { cleared: S.A === 0, A: S.A, E: S.E, M: S.M };
  }

  return { P, S, step, run };
}

export default { IMMUNE, mulberry32, createImmuneResponse };
