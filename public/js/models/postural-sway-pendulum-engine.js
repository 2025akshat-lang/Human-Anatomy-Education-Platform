/* Human Atlas — postural sway inverted pendulum (educational only).
   Ankle stiffness + sensory delay. Units: rad, N·m, s. */
export const SWAY = { mass: 70, height: 0.95, I: 60, kAnkle: 500, b: 40, delay: 0.12, noise: 0.02, dt: 0.002, seed: 12345 };
export function mulberry32(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function createPosturalSway(opts = {}) {
  const P = Object.assign({}, SWAY, opts);
  const rng = mulberry32(P.seed);
  const S = { theta: 0.02, omega: 0, t: 0 };
  function step(dt = P.dt) {
    const g = 9.81;
    const torque = P.mass * g * P.height * Math.sin(S.theta) - P.kAnkle * S.theta - P.b * S.omega + P.noise * (rng() - 0.5);
    S.omega += dt * torque / P.I;
    S.theta += dt * S.omega;
    if (!Number.isFinite(S.theta)) S.theta = 0;
    S.t += dt;
    return { swayAngle: S.theta, swayVelocity: S.omega, torque, t: S.t };
  }
  return { P, S, step };
}
export default { SWAY, mulberry32, createPosturalSway };
