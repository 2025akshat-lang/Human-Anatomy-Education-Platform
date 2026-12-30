/* Human Atlas — reciprocal inhibition (educational only).
   Agonist–antagonist Ia inhibitory interneuron pair. Units: arbitrary, s. */
export const RECIP = { drive: 1, gain: 0.9, dt: 0.01 };
export function createReciprocalInhibition(opts = {}) {
  const P = Object.assign({}, RECIP, opts);
  const S = { agonist: 0, antagonist: 0, t: 0 };
  function step(dt = P.dt) {
    S.agonist += dt * (P.drive - S.agonist) / 0.02;
    S.antagonist += dt * (P.drive * (1 - P.gain) - S.antagonist) / 0.02;
    S.t += dt;
    return { agonist: S.agonist, antagonist: S.antagonist, netTorque: S.agonist - S.antagonist, t: S.t };
  }
  return { P, S, step, setDrive: (d) => { P.drive = d; } };
}
export default { RECIP, createReciprocalInhibition };
