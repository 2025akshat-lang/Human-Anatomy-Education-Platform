/* Human Atlas — intestinal peristalsis (educational only).

   1D compliant gut tube coupled to interstitial cells of Cajal (ICC) slow-wave
   pacemaker phase driving travelling circular-muscle occlusion waves and bolus
   transport.  Units: m, s, Hz, mL.
 */
export const GUT = {
  N: 120, L: 0.6,            // m
  slowWaveHz: 0.05,          // 3 cycles/min gastric-like
  waveSpeed: 0.02,           // m/s aboral propagation
  occlusion: 0.6,            // fractional radius reduction at the contraction peak
  r0: 0.015,                 // m resting radius
  bolusVolume: 30,           // mL
  dt: 0.05,                  // s
};

export function createPeristalsis(opts = {}) {
  const P = Object.assign({}, GUT, opts);
  const dx = P.L / (P.N - 1);
  const radius = new Float32Array(P.N).fill(P.r0);
  const bolus = new Float32Array(P.N);          // mL per segment
  bolus[Math.round(P.N * 0.25)] = P.bolusVolume;
  let t = 0;

  function slowWave(x, tt) {
    return 0.5 * (1 - Math.cos(2 * Math.PI * (P.slowWaveHz * tt - x / P.waveSpeed * 0.05)));
  }

  function step(dt = P.dt) {
    for (let i = 0; i < P.N; i++) {
      const m = slowWave(i * dx, t);
      radius[i] = P.r0 * (1 - P.occlusion * m);
    }
    /* bolus transport: advected by the occlusion gradient (aboral) */
    const flux = new Float32Array(P.N);
    for (let i = 0; i < P.N - 1; i++) {
      const dr = radius[i + 1] - radius[i];
      flux[i] = Math.max(0, -dr) * bolus[i] * 200;     // squeeze downstream
    }
    for (let i = 0; i < P.N - 1; i++) {
      const q = Math.min(bolus[i], dt * flux[i]);
      bolus[i] -= q; bolus[i + 1] += q;
    }
    t += dt;
    return bolus;
  }

  function centroid() {
    let s = 0, m = 0;
    for (let i = 0; i < P.N; i++) { s += i * dx * bolus[i]; m += bolus[i]; }
    return m > 0 ? s / m : 0;
  }

  return { P, N: P.N, radius, bolus, step, centroid, slowWave: (x) => slowWave(x, t), t: () => t };
}

export default { GUT, createPeristalsis };
