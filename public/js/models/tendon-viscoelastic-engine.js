/* Human Atlas — quasi-linear viscoelastic tendon (educational only).

   QLV (Fung reduced relaxation kernel approximated by a Prony series) tendon
   model: elastic energy storage, hysteresis energy loss (%), creep and stress
   relaxation.  Units: Pa, %, s.
 */
export const TENDON = {
  E: 1.2e9,                // Pa linear-region modulus
  toeStrain: 0.02,         // toe-region strain
  branches: [{ g: 0.08, tau: 5 }, { g: 0.06, tau: 60 }],
  strainRate: 0.01,        // 1/s
  maxStrain: 0.04,
  holdSeconds: 120,
  dt: 0.5,
};

export function createTendonQLV(opts = {}) {
  const P = Object.assign({}, TENDON, opts);
  const q = new Float64Array(P.branches.length);
  let prevElastic = 0;

  /* Fung elastic response: exponential toe region then linear */
  function elastic(strain) {
    const s = Math.max(0, strain);
    if (s < P.toeStrain) return P.E * (s * s) / (2 * P.toeStrain);
    return P.E * (s - P.toeStrain / 2);
  }

  function step(strain, dt = P.dt) {
    const e = elastic(strain);
    let sig = e;
    for (let k = 0; k < P.branches.length; k++) {
      const tau = P.branches[k].tau;
      const a = Math.exp(-dt / tau);
      q[k] = a * q[k] + P.branches[k].g * (e - prevElastic);
      sig += q[k];
    }
    prevElastic = e;
    return sig;
  }

  function loadingLoop() {
    const up = [], down = [];
    for (let i = 0; i <= 100; i++) { const s = P.maxStrain * i / 100; up.push(step(s)); }
    for (let i = 100; i >= 0; i--) { const s = P.maxStrain * i / 100; down.push(step(s)); }
    let a1 = 0, a2 = 0;
    for (let i = 1; i <= 100; i++) { a1 += 0.5 * (up[i] + up[i - 1]) * P.maxStrain / 100; a2 += 0.5 * (down[i] + down[i - 1]) * P.maxStrain / 100; }
    return { up, down, hysteresisPct: 100 * (a1 - a2) / Math.max(a1, 1e-12) };
  }

  function stressRelaxation() {
    const n = Math.round(P.holdSeconds / P.dt);
    const trace = new Float32Array(n);
    const sig0 = step(P.maxStrain);
    let sig = sig0;
    for (let i = 0; i < n; i++) { sig = step(P.maxStrain); trace[i] = sig; }
    return { trace, relaxationPct: 100 * (1 - trace[n - 1] / Math.max(sig0, 1e-12)) };
  }

  return { P, step, loadingLoop, stressRelaxation, elastic };
}

export default { TENDON, createTendonQLV };
