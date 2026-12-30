/* Human Atlas — hip joint mechanics (educational only).

   Pauwels free-body + spherical acetabular cup contact model: hip joint
   reaction force magnitude and angle in double-leg vs single-leg stance
   (and cane / contralateral load-reduction mechanics).  Units: N, deg, N·m.
 */
export const HIP = {
  bodyWeight: 700,          // N
  abductorArm: 0.05,        // m (lever arm to the hip centre)
  bodyArm: 0.10,            // m
  hipAngle: 70,             // deg abductor pull angle from vertical
  caneFactor: 0.5,          // fraction of body weight supported by a cane
};

export function createHipModel(opts = {}) {
  const P = Object.assign({}, HIP, opts);

  function singleLeg(cane = 0) {
    /* moment balance about the hip: abductor * abductorArm = (W - cane) * bodyArm */
    const effective = P.bodyWeight * (1 - cane * P.caneFactor);
    const abductor = effective * P.bodyArm / P.abductorArm;
    const a = P.hipAngle * Math.PI / 180;
    const Jx = abductor * Math.sin(a);
    const Jy = abductor * Math.cos(a) + effective;
    return { abductorForce: abductor, Jx, Jy, reaction: Math.hypot(Jx, Jy), angleDeg: Math.atan2(Jx, Jy) * 180 / Math.PI };
  }

  function doubleLeg() {
    const abductor = P.bodyWeight * 0.5 * P.bodyArm / P.abductorArm;
    return { abductorForce: abductor, reaction: P.bodyWeight * 0.5 + abductor * 0.5 };
  }

  return { P, singleLeg, doubleLeg, cane: (c) => singleLeg(c) };
}

export default { HIP, createHipModel };
