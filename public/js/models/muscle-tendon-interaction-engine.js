/* Human Atlas — muscle–tendon interaction (educational only).

   Coupled compliant tendon + pennate contractile fibre ODE illustrating
   catapult power amplification (slow pre-stretch storing elastic energy in the
   tendon, then rapid recoil exceeding the peak fibre shortening power).
   Units: N, m, W.
 */
export const MTU = {
  fibreLength0: 0.10,      // m
  tendonLength0: 0.25,     // m
  tendonK: 8e4,            // N/m
  Fmax: 3000,              // N
  vmax: 6 * 0.10,          // m/s (6 lengths/s)
  preStretchTime: 0.3,     // s
  releaseTime: 0.08,       // s
  dt: 1e-3,                // s
};

export function createMuscleTendon(opts = {}) {
  const P = Object.assign({}, MTU, opts);
  let tendonStrain = 0, fibreLength = P.fibreLength0, t = 0;
  const trace = [];

  /* Hill force–velocity */
  function fibreForce(v, activation = 1) {
    const vn = v / P.vmax;
    if (vn >= 1) return 0;
    const conc = vn > 0 ? (1 - vn) / (1 + vn * 2.5) : (1 + 2 * vn) / (1 - vn * 1.5);
    return P.Fmax * activation * Math.max(0, Math.min(1.5, conc));
  }

  function step(dt = P.dt) {
    const phase = t < P.preStretchTime ? 'preStretch' : 'recoil';
    /* pre-stretch: slow lengthening stretches the tendon; recoil: fast shortening */
    const fibreVelocity = phase === 'preStretch' ? 0.05 : -P.vmax * 0.9;
    const Ffibre = fibreForce(fibreVelocity, 1);
    /* tendon force is the same as fibre force (series) */
    tendonStrain = Ffibre / (P.tendonK * P.tendonLength0);
    fibreLength = Math.max(0.5 * P.fibreLength0, fibreLength + fibreVelocity * dt);
    const power = Ffibre * Math.abs(fibreVelocity);
    t += dt;
    trace.push({ t, phase, F: Ffibre, power, tendonStrain });
    return { Ffibre, power, tendonStrain };
  }

  function run() {
    const total = P.preStretchTime + P.releaseTime;
    while (t < total) step();
    const fibrePowerPeak = Math.max(...trace.map((r) => r.power));
    const recoil = trace.filter((r) => r.phase === 'recoil');
    const peakPower = Math.max(...recoil.map((r) => r.power));
    return { peakFibrePower: fibrePowerPeak, peakTotalPower: peakPower,
      amplification: peakPower / Math.max(fibrePowerPeak, 1e-9), trace };
  }

  return { P, step, run, fibreForce };
}

export default { MTU, createMuscleTendon };
