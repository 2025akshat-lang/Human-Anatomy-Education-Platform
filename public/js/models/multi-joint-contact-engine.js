/* Human Atlas — multi-surface joint contact (educational only).

   Coupled penalty contact across three articulated patches (medial
   tibiofemoral, lateral tibiofemoral, patellofemoral) enforcing total load
   equilibrium.  Units: N, Pa, m^2.
 */
export const MJC = { totalLoad: 2000, stiffness: 1e9, areas: [3.0e-4, 2.4e-4, 1.6e-4], gaps: [0, 0.2e-3, 0.5e-3], dt: 0.01 };

export function createMultiJointContact(opts = {}) {
  const P = Object.assign({}, MJC, opts);
  const S = { t: 0, penetration: [0, 0, 0], forces: [0, 0, 0] };
  function step(dt = 0.01) {
    S.t += dt;
    /* solve the load split: F_i = k * A_i * max(0, pen - gap_i) with sum F = load */
    let pen = 0;
    for (let iter = 0; iter < 40; iter++) {
      let total = 0;
      for (let i = 0; i < 3; i++) total += P.stiffness * P.areas[i] * Math.max(0, pen - P.gaps[i]);
      pen += (P.totalLoad - total) / (P.stiffness * (P.areas[0] + P.areas[1] + P.areas[2]));
    }
    for (let i = 0; i < 3; i++) {
      S.penetration[i] = Math.max(0, pen - P.gaps[i]);
      S.forces[i] = P.stiffness * P.areas[i] * S.penetration[i];
    }
    return { forceMedial: S.forces[0], forceLateral: S.forces[1], forcePatella: S.forces[2],
      totalForce: S.forces[0] + S.forces[1] + S.forces[2], t: S.t };
  }
  return { P, S, step };
}

export default { MJC, createMultiJointContact };
