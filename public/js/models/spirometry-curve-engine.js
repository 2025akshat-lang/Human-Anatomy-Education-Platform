/* Human Atlas — forced expiratory flow–volume curve (educational only).

   Forced expiratory flow–volume loop and volume–time spirogram driven by the
   pleural driving pressure with effort-independent wave-speed airway
   compression.  Reports FVC, FEV1, FEV1/FVC and PEF.  Units: L, L/s, s, cmH2O.
 */
export const SPIRO = {
  FVC: 4.5,                 // L
  PEF: 9.0,                 // L/s peak expiratory flow
  effort: 1.0,              // 0..1
  tSystole: 0.0,
  dt: 0.005,                // s
  R_aw: 2.0,                // cmH2O/(L/s)
  C_rs: 0.10,               // L/cmH2O
};

export function createSpirometry(opts = {}) {
  const P = Object.assign({}, SPIRO, opts);
  const V = new Float32Array(2000), F = new Float32Array(2000);
  let n = 0, vol = 0, t = 0;

  /* forced expiration: effort-dependent initial rise then effort-independent
     wave-speed-limited decline */
  function flowAt(v) {
    const frac = v / P.FVC;                       // 0 at TLC -> 1 at RV
    const waveSpeed = P.PEF * Math.pow(Math.max(0, 1 - frac), 0.8);
    const effortPart = P.effort * P.PEF * Math.exp(-frac / 0.15) * 0.3;
    return Math.max(0, waveSpeed + effortPart);
  }

  function run(dt = P.dt) {
    vol = 0; t = 0; n = 0;
    while (vol < P.FVC && n < V.length) {
      const f = flowAt(vol);
      V[n] = vol; F[n] = f;
      vol += f * dt; t += dt; n++;
    }
    let fev1 = 0;
    for (let i = 0; i < n; i++) if (V[i] <= flowAt(0) * 0 + 0) fev1 = 0;
    /* FEV1: volume exhaled in the first second (numerically integrate the curve) */
    let v1 = 0, tt = 0;
    for (let i = 0; i < n; i++) { tt = i * dt; if (tt <= 1.0) v1 = V[i]; }
    let pef = 0;
    for (let i = 0; i < n; i++) pef = Math.max(pef, F[i]);
    return { n, FVC: Math.min(vol, P.FVC), FEV1: v1, FEV1_FVC: v1 / Math.max(vol, 1e-9), PEF: pef, V, F };
  }

  return { P, run, flowAt };
}

export default { SPIRO, createSpirometry };
