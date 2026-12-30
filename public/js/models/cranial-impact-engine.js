/* Human Atlas — cranial impact kinematics (educational only).

   Lumped + 1D wave-propagation head-kinematics impact model: linear
   acceleration a(t), angular acceleration alpha(t), Head Injury Criterion
   HIC15 and relative brain–skull lag displacement.  Educational physics metric
   only — not a clinical concussion assessment.
   Units: m/s^2, rad/s^2, m.
 */
export const IMPACT = {
  mass: 4.5,                // kg head mass
  impulse: 40,              // N·s translational impulse
  duration: 0.02,           // s pulse duration
  momentArm: 0.03,          // m offset of the impact line
  inertia: 0.025,           // kg·m^2 head inertia
  brainLagStiffness: 800,   // N/m skull–brain coupling
  dt: 0.0005,               // s
};

export function createCranialImpact(opts = {}) {
  const P = Object.assign({}, IMPACT, opts);
  const aPeak = P.impulse / (P.mass * P.duration);
  const alphaPeak = P.impulse * P.momentArm / (P.inertia * P.duration);

  function kinematics(seconds = 0.1) {
    const n = Math.round(seconds / P.dt);
    const a = new Float32Array(n), alpha = new Float32Array(n), lag = new Float32Array(n);
    let lagDisp = 0, lagVel = 0;
    for (let i = 0; i < n; i++) {
      const t = i * P.dt;
      const pulse = t < P.duration ? Math.sin(Math.PI * t / P.duration) : 0;
      a[i] = aPeak * pulse;
      alpha[i] = alphaPeak * pulse;
      /* relative brain–skull lag driven by the angular acceleration */
      lagVel += P.dt * (alpha[i] * P.momentArm * P.mass - P.brainLagStiffness * lagDisp);
      lagDisp += P.dt * lagVel;
      lag[i] = lagDisp;
    }
    return { a, alpha, lag };
  }

  /* HIC15 = max over 15 ms windows of (t2 - t1) [ (1/(t2-t1)) ∫ a dt ]^2.5 */
  function hic15(seconds = 0.1) {
    const k = kinematics(seconds);
    const win = Math.round(0.015 / P.dt);
    let best = 0;
    for (let i = 0; i + win < k.a.length; i++) {
      let s = 0;
      for (let j = i; j < i + win; j++) s += k.a[j];
      const mean = s / win;
      const hic = 0.015 * Math.pow(mean, 2.5);
      if (hic > best) best = hic;
    }
    return best;
  }

  return { P, kinematics, hic15, aPeak, alphaPeak };
}

export default { IMPACT, createCranialImpact };
