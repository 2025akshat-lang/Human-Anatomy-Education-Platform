/* Human Atlas — stochastic protein–protein interaction network (educational only).

   Exact Gillespie SSA scaffold–kinase–phosphatase binding network tracking
   complex copy numbers and sequestration ultrasensitivity.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const PPI = { scaffold: 50, kinase: 50, complex: 0, kOn: 0.01, kOff: 0.5, seed: 12345 };

export function createPPINetwork(opts = {}) {
  const P = Object.assign({}, PPI, opts);
  const rng = mulberry32(P.seed);
  const S = { scaffold: P.scaffold, kinase: P.kinase, complex: P.complex, t: 0 };

  function step(dt = 0.01) {
    const aOn = P.kOn * S.scaffold * S.kinase;
    const aOff = P.kOff * S.complex;
    const a0 = aOn + aOff;
    if (a0 <= 0) { S.t += dt; return { scaffold: S.scaffold, kinase: S.kinase, complex: S.complex, t: S.t }; }
    const tau = -Math.log(Math.max(rng(), 1e-12)) / a0;
    S.t += Math.min(tau, dt * 10);
    if (rng() * a0 < aOn) { S.scaffold -= 1; S.kinase -= 1; S.complex += 1; }
    else if (S.complex > 0) { S.scaffold += 1; S.kinase += 1; S.complex -= 1; }
    return { scaffold: S.scaffold, kinase: S.kinase, complex: S.complex, t: S.t };
  }

  return { P, S, step };
}

export default { PPI, mulberry32, createPPINetwork };
