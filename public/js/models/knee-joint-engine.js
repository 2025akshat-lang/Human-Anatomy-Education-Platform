/* Human Atlas — knee joint biomechanics (educational only).

   Sagittal tibiofemoral + patellofemoral model coupling cruciate / collateral
   ligament bundles (ACL, PCL, MCL, LCL), meniscal load-sharing fraction,
   femoral rollback over 0–135° flexion and the quadriceps tendon lever arm.
   Units: deg, N, mm.
 */
export const KNEE = {
  flexion: [0, 30, 60, 90, 120, 135],
  quadricepsForce: 800,       // N
  patellaHeight: 45,          // mm
  tibialSlope: 7,             // deg
  meniscusShare: 0.55,        // fraction of tibiofemoral load
  ligamentStiffness: 200,     // N/mm
};

export function createKneeModel(opts = {}) {
  const P = Object.assign({}, KNEE, opts);

  function state(deg) {
    const th = deg * Math.PI / 180;
    /* femoral rollback (mm) grows with flexion */
    const rollback = 12 * Math.sin(th * 0.9);
    /* quadriceps lever arm (mm) from the patella geometry */
    const leverArm = P.patellaHeight * Math.sin(th + 0.3) + 20;
    /* ligament strain: ACL tightens near extension, PCL in flexion */
    const acl = Math.max(0, Math.cos(th) - 0.4) * 6;
    const pcl = Math.max(0, Math.sin(th) - 0.3) * 8;
    const mcl = Math.max(0, Math.sin(th) * 0.3) * 3;
    const lcl = Math.max(0, Math.cos(th) * 0.25) * 2;
    const tfLoad = P.quadricepsForce * 1.5;
    const meniscusLoad = tfLoad * P.meniscusShare;
    return { flexion: deg, rollback, leverArm, aclStrain: acl, pclStrain: pcl, mclStrain: mcl, lclStrain: lcl,
      tibiofemoralLoad: tfLoad, meniscusLoad, cartilageLoad: tfLoad - meniscusLoad,
      ligamentForce: (acl + pcl + mcl + lcl) * P.ligamentStiffness * 0.01 };
  }

  return { P, state, sweep: () => P.flexion.map(state) };
}

export default { KNEE, createKneeModel };
