/* Human Atlas — saccade oculomotor plant (educational only).
   Robinson pulse–step burst integrator: burst -> neural integrator -> eye plant. Units: deg, deg/s, s. */
export const SACCADE = { burst: 500, T: 0.06, tauPlant: 0.15, tauInt: 20, dt: 0.001 };
export function createSaccadePlant(opts = {}) {
  const P = Object.assign({}, SACCADE, opts);
  const S = { t: 0, position: 0, velocity: 0, integrator: 0, burst: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    S.burst = S.t < P.T ? P.burst : 0;                 // pulse
    S.integrator += dt * (S.burst - S.integrator / P.tauInt);  // step (neural integrator)
    const target = S.integrator * 0.02;                 // deg
    S.velocity += dt * (target - S.position) / P.tauPlant;
    S.position += dt * S.velocity;
    return { burst: S.burst, integrator: S.integrator, eyePosition: S.position, eyeVelocity: S.velocity, t: S.t };
  }
  return { P, S, step };
}
export default { SACCADE, createSaccadePlant };
