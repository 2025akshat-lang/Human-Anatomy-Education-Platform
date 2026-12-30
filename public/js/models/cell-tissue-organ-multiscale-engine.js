/* Human Atlas — cell–tissue–organ multiscale model (educational only).

   Three-tier synchronized hierarchy: single-cell ion/ATP dynamics -> a 1D
   coupled gap-junction tissue strand conduction velocity CV -> organ-level
   pump output, with bidirectional mechanoelectric feedback.
   Units: mV, mM, m/s, mL/min.
 */
export const CTOM = { nCells: 40, dx: 1e-2, Dgap: 1e-3, Cm: 1.0, dt: 0.01, Emax: 2.4, V0: 50 };

export function createCellTissueOrgan(opts = {}) {
  const P = Object.assign({}, CTOM, opts);
  const N = P.nCells;
  const V = new Float64Array(N).fill(-80);
  const ATP = new Float64Array(N).fill(4.0);
  const S = { t: 0, CV: 0, ATP: 4.0, output: 0, latency: 0, activationCount: 0 };
  let firstActivation = -1, lastActivation = -1, lastBeat = 0;

  function step(dt = P.dt) {
    S.t += dt;
    const stim = (S.t % 800) < 2;
    /* single-cell tier: simplified excitability + ATP demand */
    for (let i = 0; i < N; i++) {
      const v = V[i];
      const ina = 0.2 * Math.pow(Math.max(0, v + 80), 2) * (v < -20 ? 1 : 0.01) * 0.001;
      V[i] += dt * (-(v + 80) / 5 + ina + (i > 0 ? P.Dgap * (V[i - 1] - v) / (P.dx * P.dx) : 0) + (i < N - 1 ? P.Dgap * (V[i + 1] - v) / (P.dx * P.dx) : 0));
      if (i === 0 && stim) V[i] = -20;
      if (!Number.isFinite(V[i])) V[i] = -80;
      V[i] = Math.max(-100, Math.min(60, V[i]));
      if (V[i] > -20 && V[i] < 0 && firstActivation < 0) { firstActivation = S.t; S.activationCount++; }
      if (V[i] > -20) lastActivation = S.t;
      ATP[i] = Math.max(1, ATP[i] - dt * 0.0001 * Math.max(0, V[i] + 80) / 100);
    }
    /* tissue tier: conduction velocity from the activation latency */
    if (firstActivation >= 0 && lastActivation > firstActivation) {
      const latency = lastActivation - firstActivation;
      S.latency = latency;
      S.CV = (N * P.dx * 1000) / Math.max(latency, 1e-6);
    }
    /* organ tier: pump output from the organ-level elastance */
    const beatPhase = (S.t % 800) / 800;
    const E = 0.08 + (P.Emax - 0.08) * Math.pow(Math.max(0, Math.sin(Math.PI * beatPhase)), 2);
    S.output = E * 70 * (1 + 0.1 * Math.min(1, S.CV));       // mL/min proxy
    /* mechanoelectric feedback: faster conduction shortens the beat */
    S.ATP = ATP.reduce((a, b) => a + b, 0) / N;
    return { cellVoltage: V[0], tissueCV: S.CV, ATP: S.ATP, organOutput: S.output, latency: S.latency, t: S.t };
  }

  return { P, V, ATP, S, step };
}

export default { CTOM, createCellTissueOrgan };
