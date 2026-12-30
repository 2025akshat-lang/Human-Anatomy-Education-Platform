/* Human Atlas — pupillary light reflex (educational only).

   Stark–Longtin–Milton delayed nonlinear differential equation for iris pupil
   area A(t) driven by retinal illuminance with a midbrain delay ring buffer;
   reproduces edge-light pupil cycling at high loop gain.  Units: mm^2, lx, s.
 */
export const PUPIL = {
  A0: 28,              // mm^2 dark-adapted area
  gain: 0.16,
  theta: 0.3,          // lx threshold
  delay: 0.25,         // s midbrain delay
  tau: 0.30,           // s time constant
  light: 100,          // lx steady illuminance
  dt: 0.005,           // s
  ringSize: 400,
};

export function createPupilReflex(opts = {}) {
  const P = Object.assign({}, PUPIL, opts);
  const ring = new Float32Array(P.ringSize).fill(P.A0);
  let idx = 0, A = P.A0, t = 0;

  function step(dt = P.dt) {
    const delayed = ring[idx];
    const lightEff = P.light * Math.pow(Math.max(0, delayed), 0.4) / (Math.pow(P.A0, 0.4));
    const dA = (P.A0 - A) / P.tau - P.gain * (lightEff / (lightEff + P.theta)) * 40;
    A += dt * dA;
    A = Math.max(2, Math.min(P.A0 * 1.3, A));
    if (!Number.isFinite(A)) A = P.A0;
    ring[idx] = A;
    idx = (idx + 1) % P.ringSize;
    t += dt;
    return A;
  }

  function run(seconds = 5, dt = P.dt) {
    const n = Math.round(seconds / dt);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = step(dt);
    return out;
  }

  return { P, get area() { return A; }, step, run, setLight: (v) => { P.light = v; } };
}

export default { PUPIL, createPupilReflex };
