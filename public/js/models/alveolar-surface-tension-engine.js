/* Human Atlas — alveolar surface tension and surfactant (educational only).

   Coupled Laplace bubble / alveolar array  dP = 2 gamma(A) / r  with a dynamic
   pulmonary surfactant surface-area isotherm (gamma falls steeply on
   compression, rises on expansion): constant gamma collapses small alveoli
   into large ones while dynamic surfactant stabilises parallel alveoli and
   creates P–V hysteresis.  Units: N/m, um, cmH2O.
 */
export const SURFACTANT = {
  gammaMax: 0.07,         // N/m (pure water-like)
  gammaMin: 0.005,        // N/m compressed surfactant film
  areaCompression: 0.4,   // fractional area at which gamma is minimal
  nAlveoli: 6,
  radii: [60e-6, 80e-6, 100e-6, 120e-6, 140e-6, 160e-6],
  dt: 0.01,
};

export function surfactantGamma(areaFrac, p = SURFACTANT) {
  /* areaFrac 1 = fully expanded, 0.4 = fully compressed */
  const f = Math.max(0, Math.min(1, (areaFrac - p.areaCompression) / (1 - p.areaCompression)));
  return p.gammaMin + (p.gammaMax - p.gammaMin) * Math.pow(f, 1.5);
}

export function createAlveolarArray(opts = {}) {
  const P = Object.assign({}, SURFACTANT, opts);
  const radii = Float32Array.from(P.radii);

  /* Laplace pressure for a given surface tension and radius */
  function pressure(r, gamma) { return 2 * gamma / Math.max(r, 1e-9); }

  /* constant surface tension: small alveoli have HIGHER pressure and empty into large ones */
  function constantTension() {
    const out = [];
    for (const r of radii) out.push({ r, gamma: P.gammaMax, P: pressure(r, P.gammaMax) });
    return out;
  }

  /* dynamic surfactant: gamma falls as the alveolus compresses */
  function dynamicSurfactant(compression = 0.5) {
    const out = [];
    for (const r of radii) {
      const areaFrac = 1 - compression;
      const gamma = surfactantGamma(areaFrac, P);
      out.push({ r, gamma, P: pressure(r, gamma) });
    }
    return out;
  }

  /* P–V hysteresis loop: gamma differs on inflation and deflation */
  function hysteresisLoop(n = 40) {
    const up = [], down = [];
    for (let i = 0; i <= n; i++) { const f = i / n; up.push({ area: f, gamma: surfactantGamma(f, P) }); }
    for (let i = n; i >= 0; i--) { const f = i / n; down.push({ area: f, gamma: surfactantGamma(f * 0.85 + 0.15, P) }); }
    return { inflation: up, deflation: down };
  }

  return { P, radii, pressure, constantTension, dynamicSurfactant, hysteresisLoop, surfactantGamma };
}

export default { SURFACTANT, surfactantGamma, createAlveolarArray };
