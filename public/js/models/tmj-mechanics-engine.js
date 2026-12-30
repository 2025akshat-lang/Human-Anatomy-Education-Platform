/* Human Atlas — temporomandibular joint mechanics (educational only).

   Bilateral TMJ rigid-jaw equilibrium coupling masseter, temporalis and
   pterygoid muscle vectors, articular-disc translation/rotation along the
   articular eminence and condylar reaction forces during symmetric vs
   unilateral biting.  Units: N, mm, deg.
 */
export const TMJ = {
  biteForce: 400,           // N
  masseter: { force: 300, angle: 70 },      // deg from horizontal
  temporalis: { force: 200, angle: 95 },
  pterygoid: { force: 120, angle: 10 },
  eminenceSlope: 35,        // deg articular eminence inclination
  opening: 0,               // mm mouth opening
};

export function createTMJModel(opts = {}) {
  const P = Object.assign({}, TMJ, opts);

  function condyleForce(muscle, bite) {
    const a = muscle.angle * Math.PI / 180;
    return { Fx: muscle.force * Math.cos(a) - bite * 0.4, Fy: muscle.force * Math.sin(a) - bite * 0.6 };
  }

  function equilibrium(unilateral = false) {
    const m = condyleForce(P.masseter, P.biteForce);
    const t = condyleForce(P.temporalis, P.biteForce);
    const p = condyleForce(P.pterygoid, P.biteForce);
    const Rx = m.Fx + t.Fx + p.Fx, Ry = m.Fy + t.Fy + p.Fy;
    const left = unilateral ? 0.25 : 0.5, right = 1 - left;
    return { leftReaction: { x: Rx * left, y: Ry * left }, rightReaction: { x: Rx * right, y: Ry * right },
      totalReaction: Math.hypot(Rx, Ry) };
  }

  function discKinematics(openingMm) {
    const frac = openingMm / 50;
    const translation = 10 * frac;                              // mm anterior translation
    const rotation = P.eminenceSlope * frac;                    // deg along the eminence
    return { translation, rotation, eminenceSlope: P.eminenceSlope };
  }

  return { P, equilibrium, discKinematics, condyleForce };
}

export default { TMJ, createTMJModel };
