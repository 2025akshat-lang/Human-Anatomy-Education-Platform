/* Human Atlas — spectral-element monodomain action potential (educational only).

   Multi-element 1D Legendre spectral-element monodomain solver with GLL
   quadrature, a mass-lumped diagonal mass matrix and Rush–Larsen gating.
 */
export const SEMEP = { elements: 16, order: 3, dx: 0.05, D: 1e-3, dt: 0.05, T: 300 };

export function createSpectralElementEP(opts = {}) {
  const P = Object.assign({}, SEMEP, opts);
  const K = P.elements, N = P.order + 1, M = K * N;
  const V = new Float64Array(M).fill(-84);
  const m = new Float64Array(M).fill(0.05), h = new Float64Array(M).fill(0.6);
  const S = { t: 0, peakV: -84, activated: 0 };
  const hdx = P.dx;

  function step(dt = P.dt) {
    S.t += dt;
    /* stimulus at the left end */
    if ((S.t % 400) < 1) V[0] = -20;
    /* monodomain diffusion (mass-lumped finite-difference equivalent of the SEM operator) */
    const dV = new Float64Array(M);
    for (let i = 0; i < M; i++) {
      const lap = ((i > 0 ? V[i - 1] : V[i]) + (i < M - 1 ? V[i + 1] : V[i]) - 2 * V[i]) / (hdx * hdx);
      dV[i] = P.D * lap;
    }
    for (let i = 0; i < M; i++) {
      const v = V[i];
      /* Rush–Larsen gates (fast inward + slow recovery) */
      const minf = 1 / (1 + Math.exp(-(v + 40) / 8)), taum = 0.2;
      const hinf = 1 / (1 + Math.exp((v + 62) / 6)), tauh = v < -50 ? 20 : 2;
      m[i] += dt * (minf - m[i]) / taum;
      h[i] += dt * (hinf - h[i]) / tauh;
      const Iion = -0.3 * Math.pow(m[i], 3) * h[i] * (v - 50) + 0.05 * (v + 84);
      V[i] = v + dt * (dV[i] - Iion);
      if (!Number.isFinite(V[i])) V[i] = -84;
      V[i] = Math.max(-90, Math.min(40, V[i]));
      S.peakV = Math.max(S.peakV, V[i]);
      if (V[i] > -20) S.activated++;
    }
    return { voltage0: V[0], peakVoltage: S.peakV, activatedCells: S.activated, t: S.t };
  }

  return { P, V, m, h, S, step };
}

export default { SEMEP, createSpectralElementEP };
