/* Human Atlas — otolith linear acceleration sensing (educational only).
   Utricle / saccule otoconial shear spring–damper. Units: m/s^2, s. */
export const OTOLITH = { mass: 1e-9, k: 1e-3, c: 2e-5, accel: 0, dt: 0.001 };
export function createOtolith(opts = {}) {
  const P = Object.assign({}, OTOLITH, opts);
  const S = { x: 0, v: 0, t: 0 };
  function step(dt = P.dt) {
    const a = P.accel;
    S.v += dt * (a - P.k * S.x / P.mass - P.c * S.v / P.mass);
    S.x += dt * S.v;
    S.t += dt;
    return { shear: S.x, shearRate: S.v, afferentRate: Math.max(0, 50 + S.x * 1e3), accel: a, t: S.t };
  }
  return { P, S, step, setAccel: (a) => { P.accel = a; } };
}
export default { OTOLITH, createOtolith };
