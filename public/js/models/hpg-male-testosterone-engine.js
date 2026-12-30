/* Human Atlas — HPG male testosterone axis (educational only).
   Pulsatile GnRH -> LH -> Leydig testosterone + inhibin B feedback. Units: ng/dL. */
export const HPG_MALE = { lh: 5, testosterone: 500, inhibinB: 150, dt: 0.1, seed: 12345 };
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function createMaleTestosterone(opts = {}) {
  const P = Object.assign({}, HPG_MALE, opts);
  const rng = mulberry32(P.seed);
  const S = { lh: P.lh, testosterone: P.testosterone, inhibinB: P.inhibinB, t: 0 };
  function step(dt = P.dt) {
    const pulse = (S.t % 7200) < 600 ? 1 : 0;                   // ~2 h LH pulses
    const neg = 1 / (1 + S.testosterone / 800);
    S.lh += dt * (5 * pulse * neg - 0.3 * S.lh);
    S.testosterone += dt * (0.5 * S.lh - 0.005 * S.testosterone) + 0.5 * (rng() - 0.5);
    S.inhibinB += dt * (0.05 * S.lh - 0.01 * S.inhibinB);
    S.t += dt;
    return { lh: S.lh, testosterone: S.testosterone, inhibinB: S.inhibinB, pulse, t: S.t };
  }
  return { P, S, step };
}
export default { HPG_MALE, mulberry32, createMaleTestosterone };
