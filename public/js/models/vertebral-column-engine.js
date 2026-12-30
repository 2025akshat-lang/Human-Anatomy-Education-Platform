/* Human Atlas — articulated thoracolumbosacral spine (educational only).

   24-segment 6-DOF spring–beam spine (C1–S1) computing flexion–extension,
   lateral bending, axial rotation, shear and follower-load deflection curves.
   Units: N·m, rad, N, m.
 */
export const SPINE = {
  segments: 24,
  kFlex: 0.35, kLat: 0.30, kRot: 0.15,   // N·m/rad rotational stiffness per segment
  kShear: 1.2e5,                          // N/m translational stiffness
  followerLoad: 400,                      // N compressive follower load
  moment: 10,                             // N·m applied moment
};

export function createSpineColumn(opts = {}) {
  const P = Object.assign({}, SPINE, opts);
  const n = P.segments;

  /* angular deflection of the whole column under a pure moment, per segment */
  function rotational(direction = 'flexion') {
    const k = direction === 'flexion' ? P.kFlex : direction === 'lateral' ? P.kLat : P.kRot;
    const perSeg = P.moment / k;
    const angles = new Float64Array(n);
    let total = 0;
    for (let i = 0; i < n; i++) {
      /* follower load stiffens the motion segment progressively */
      const stiff = 1 + (P.followerLoad / 1000) * (i / n) * 0.5;
      angles[i] = perSeg / stiff;
      total += angles[i];
    }
    return { angles, totalRotation: total };
  }

  function shear(force = 500) {
    const disp = force / P.kShear;
    return { displacement: disp * n, perSegment: disp };
  }

  function curve(direction = 'flexion', moments = 20) {
    const out = [];
    const m0 = P.moment;
    for (let i = 0; i < moments; i++) {
      P.moment = m0 * (i + 1) / moments;
      out.push({ moment: P.moment, rotation: rotational(direction).totalRotation });
    }
    P.moment = m0;
    return out;
  }

  return { P, rotational, shear, curve };
}

export default { SPINE, createSpineColumn };
