/* Human Atlas — bone–muscle–joint coupled biomechanics (educational only).

   Connects skeletal-muscle active tendon force -> joint moment equilibrium
   (knee / hip contact force) -> daily mechanical strain stimulus feeding the
   bone-remodelling engine's apparent density adaptation.
   Units: N, N·m, Pa, g/cm^3.
 */
import { createSkeletalMuscle } from './skeletal-muscle-engine.js';
import { createKneeModel } from './knee-joint-engine.js';
import { createHipModel } from './hip-joint-engine.js';
import { createBoneRemodelling } from './bone-remodelling-engine.js';

export const BMJ = { momentArm: 0.04, dailyCycles: 1000, dt: 0.01, E: 15e9 };

export function createBoneMuscleJoint(opts = {}) {
  const P = Object.assign({}, BMJ, opts);
  const muscle = createSkeletalMuscle({});
  const knee = createKneeModel({});
  const hip = createHipModel({});
  const bone = createBoneRemodelling({});
  const S = { t: 0, force: 0, kneeMoment: 0, hipContact: 0, strain: 0, density: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    /* 1. muscle force (reused skeletal muscle engine) */
    if (typeof muscle.step === 'function') muscle.step(dt);
    S.force = typeof muscle.isometricForce === 'function' ? muscle.isometricForce(1) : 0;
    /* 2. joint moment + contact force */
    S.kneeMoment = S.force * P.momentArm;
    const hipR = hip.singleLeg(0);
    S.hipContact = hipR.reaction;
    const kneeState = knee.state(30);
    S.kneeMoment += kneeState.tibiofemoralLoad * 0.001;
    /* 3. daily mechanical strain stimulus -> bone remodelling density */
    S.strain = S.hipContact / P.E * 1e-4;
    if (typeof bone.step === 'function') bone.step();
    S.density = typeof bone.meanDensity === 'function' ? bone.meanDensity() : 0;
    return { muscleForce: S.force, kneeMoment: S.kneeMoment, hipContactForce: S.hipContact,
      boneStrain: S.strain, apparentDensity: S.density, t: S.t };
  }

  return { P, muscle, knee, hip, bone, S, step };
}

export default { BMJ, createBoneMuscleJoint };
