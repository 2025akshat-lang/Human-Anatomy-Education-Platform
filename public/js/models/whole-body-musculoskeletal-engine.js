/* Human Atlas — whole-body musculoskeletal static optimisation (educational only).

   Static-optimisation redundancy solver distributing net sagittal joint
   torques (hip, knee, ankle) across 16 muscle–tendon actuators:
       min  sum (F_m / F_max,m)^2   s.t.  moment equilibrium, 0 <= F_m <= F_max,m
   Units: N, N·m, m.
 */
export const MSK = {
  nMuscles: 16,
  jointTorque: { hip: 60, knee: 45, ankle: 30 },   // N·m
  maxForce: 3000,                                   // N
  momentArm: 0.04,                                  // m
};

export function createMusculoskeletalSolver(opts = {}) {
  const P = Object.assign({}, MSK, opts);
  const nM = P.nMuscles;

  /* moment-arm matrix A: joint x muscle (three joints, 16 actuators) */
  const A = Array.from({ length: 3 }, () => new Float64Array(nM));
  for (let j = 0; j < nM; j++) {
    const arm = P.momentArm * (0.7 + 0.6 * ((j * 37) % 10) / 10);
    A[j % 3][j] = arm;
  }
  const b = [P.jointTorque.hip, P.jointTorque.knee, P.jointTorque.ankle];

  /* projected gradient on the box-constrained least-squares problem */
  function solve(iter = 4000, lr = 1e-4) {
    let F = new Float64Array(nM).fill(P.maxForce * 0.05);
    const obj = (f) => {
      let s = 0;
      for (let i = 0; i < 3; i++) { let r = -b[i]; for (let j = 0; j < nM; j++) r += A[i][j] * f[j]; s += r * r; }
      let reg = 0;
      for (let j = 0; j < nM; j++) reg += Math.pow(f[j] / P.maxForce, 2);
      return s + 0.01 * reg;
    };
    for (let it = 0; it < iter; it++) {
      const g = new Float64Array(nM);
      const r = [0, 1, 2].map((i) => { let v = -b[i]; for (let j = 0; j < nM; j++) v += A[i][j] * F[j]; return v; });
      for (let j = 0; j < nM; j++) {
        let s = 0.02 * F[j] / (P.maxForce * P.maxForce);
        for (let i = 0; i < 3; i++) s += 2 * A[i][j] * r[i];
        g[j] = s;
      }
      for (let j = 0; j < nM; j++) F[j] = Math.max(0, Math.min(P.maxForce, F[j] - lr * g[j] * 1e3));
    }
    return { F, objective: obj(F), residual: [0, 1, 2].map((i) => b[i] - A[i].reduce((s, a, j) => s + a * F[j], 0)) };
  }

  return { P, A, b, solve, nM };
}

export default { MSK, createMusculoskeletalSolver };
