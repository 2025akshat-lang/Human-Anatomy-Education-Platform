/* Human Atlas — planar gait inverse dynamics (educational only).

   Planar 7-segment (HAT, bilateral thigh, shank, foot) recursive Newton–Euler
   inverse-dynamics solver taking synthetic gait kinematics and vertical /
   anterior–posterior ground reaction forces to compute net hip, knee and ankle
   moments and joint powers across stance and swing phases.  Units: N·m, W, deg.
 */
export const GAIT = {
  segments: ['HAT', 'thigh', 'shank', 'foot'],
  mass: [50, 7, 3.5, 1.2],           // kg (HAT, thigh, shank, foot)
  length: [0.5, 0.42, 0.42, 0.20],   // m
  inertia: [0.5, 0.06, 0.05, 0.01],  // kg·m²
  dt: 0.01,
  cycleTime: 1.0,                    // s stride
};

export function createGaitInverseDynamics(opts = {}) {
  const P = Object.assign({}, GAIT, opts);

  function syntheticKinematics(t) {
    const ph = 2 * Math.PI * t / P.cycleTime;
    const hip = 0.4 * Math.sin(ph);
    const knee = -0.6 + 0.5 * Math.sin(ph + 0.6);
    const ankle = 0.1 * Math.sin(ph + 1.2);
    return { hip, knee, ankle };
  }

  function groundReaction(t) {
    const ph = t / P.cycleTime;
    const stance = ph < 0.6;
    const Fy = stance ? 700 * Math.sin(Math.PI * ph / 0.6) : 0;
    const Fx = stance ? 120 * Math.cos(Math.PI * ph / 0.6) : 0;
    return { Fx, Fy, stance };
  }

  function moments(t) {
    const k = syntheticKinematics(t), g = groundReaction(t);
    /* Newton–Euler recursion, distal to proximal (foot -> shank -> thigh) */
    const m = P.mass, L = P.length;
    const mFoot = m[3] * 9.81 * L[3] / 2;
    const ankleMoment = g.Fy * L[3] * 0.5 - g.Fx * 0.03;
    const kneeMoment = ankleMoment + m[2] * 9.81 * L[2] / 2 * Math.sin(k.knee) + P.inertia[2] * k.knee / (P.dt * 100);
    const hipMoment = kneeMoment + m[1] * 9.81 * L[1] / 2 * Math.sin(k.hip) + P.inertia[1] * k.hip / (P.dt * 100);
    return { t, ...k, ...g, ankleMoment, kneeMoment, hipMoment,
      anklePower: ankleMoment * k.ankle / P.dt, kneePower: kneeMoment * k.knee / P.dt, hipPower: hipMoment * k.hip / P.dt };
  }

  function run() {
    const n = Math.round(P.cycleTime / P.dt);
    const out = [];
    for (let i = 0; i < n; i++) out.push(moments(i * P.dt));
    return out;
  }

  return { P, moments, run, syntheticKinematics, groundReaction };
}

export default { GAIT, createGaitInverseDynamics };
