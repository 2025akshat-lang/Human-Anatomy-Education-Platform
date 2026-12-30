/* Human Atlas — accommodation response (educational only).

   Closed-loop ciliary muscle + crystalline lens dioptric control with a neural
   blur dead-zone (depth of focus), tonic bias and age-related presbyopic
   amplitude decline.  Units: dioptres (D), years.
 */
export const ACCOM = {
  targetDioptres: 2.0,      // accommodative demand (1/target distance)
  tonicBias: 0.5,           // D dark/tonic accommodation
  deadZone: 0.25,           // D depth of focus
  gain: 1.2,
  tau: 0.35,                // s
  age: 30,                  // years
  dt: 0.05,                 // s
};

/* Hofstetter age-dependent amplitude of accommodation (D) */
export function amplitudeOfAccommodation(age) {
  return Math.max(0.5, 18.5 - 0.3 * age);
}

export function createAccommodation(opts = {}) {
  const P = Object.assign({}, ACCOM, opts);
  const S = { D: P.tonicBias, t: 0 };

  function step(dt = P.dt) {
    const amp = amplitudeOfAccommodation(P.age);
    const err = P.targetDioptres - S.D;
    const drive = Math.abs(err) < P.deadZone ? 0 : P.gain * (err - Math.sign(err) * P.deadZone);
    const target = Math.max(P.tonicBias, Math.min(amp, P.tonicBias + P.targetDioptres));
    S.D += dt * (drive + (target - S.D) * 0.2) / P.tau;
    S.D = Math.max(0, Math.min(amp, S.D));
    S.t += dt;
    return S.D;
  }

  return { P, S, step, amplitude: () => amplitudeOfAccommodation(P.age) };
}

export default { ACCOM, amplitudeOfAccommodation, createAccommodation };
