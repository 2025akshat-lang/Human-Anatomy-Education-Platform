/* Human Atlas — cutaneous mechanoreceptor filterbank (educational only).
   SA1 / RA1 / SA2 / RA2 (Pacinian) viscoelastic filters. Units: Hz, spikes/s. */
export const MECH = { sa1: 0, ra1: 0, sa2: 0, ra2: 0, dt: 0.001, t: 0 };
export function createMechanoreceptors(opts = {}) {
  const P = Object.assign({}, MECH, opts);
  const S = { sa1: 0, ra1: 0, sa2: 0, ra2: 0, prev: 0, t: 0 };
  const drive = () => (P.sa1 + P.ra1 + P.sa2 + P.ra2) * 0.25;
  function step(dt = P.dt) {
    const x = drive();
    const dx = (x - S.prev) / Math.max(dt, 1e-6);
    S.prev = x;
    S.sa1 += dt * (x - S.sa1) / 0.05;
    S.ra1 += dt * (Math.abs(dx) * 0.05 - S.ra1) / 0.01;
    S.sa2 += dt * (x - S.sa2) / 0.4;
    S.ra2 += dt * (Math.abs(dx) * 0.05 - S.ra2) / 0.005;
    S.t += dt;
    return { sa1: S.sa1, ra1: S.ra1, sa2: S.sa2, ra2: S.ra2, t: S.t };
  }
  return { P, S, step };
}
export default { MECH, createMechanoreceptors };
