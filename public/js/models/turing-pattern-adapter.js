/* Human Atlas — Turing pattern adapter (educational only).

   Thin adapter reusing tissue-morphogenesis-engine.js morphogen PDE layer
   (zero duplicate equations) exposing the dispersion relation lambda(k^2)
   instability band.
 */
import { createMorphogenesis } from './tissue-morphogenesis-engine.js';

export function createTuringAdapter(opts = {}) {
  const core = createMorphogenesis(opts);
  const Du = opts?.Du ?? 1.0, Dv = opts?.Dv ?? 10.0, a = opts?.a ?? 0.5, b = opts?.b ?? 1.0;

  /* linear stability of the Schnakenberg-type kinetics at wavenumber k */
  function dispersion(k) {
    const k2 = k * k;
    const J11 = -a * a * b - 1, J12 = -a * a * 0 + 1, J21 = 0, J22 = 0;
    /* trace and determinant of the linearised operator (with diffusion) */
    const tr = J11 - (Du + Dv) * k2;
    const det = (J11 - Du * k2) * (0 - Dv * k2) - J12 * J21;
    const disc = tr * tr - 4 * det;
    const lambdaMax = disc >= 0 ? (tr + Math.sqrt(disc)) / 2 : tr / 2;
    return { k, k2, lambda: lambdaMax, unstable: lambdaMax > 0 };
  }

  function band(kMin = 0.1, kMax = 3, n = 40) {
    const out = [];
    for (let i = 0; i < n; i++) out.push(dispersion(kMin + (kMax - kMin) * i / (n - 1)));
    const unstable = out.filter((d) => d.unstable);
    return { band: out, hasInstability: unstable.length > 0, kCritical: unstable.length ? unstable[0].k : 0 };
  }

  function step(dt = 0.01) {
    if (typeof core.step === 'function') core.step(dt);
    const b2 = band();
    const varr = typeof core.variance === 'function' ? core.variance() : 0;
    return { patternVariance: varr, kCritical: b2.kCritical, instability: b2.hasInstability ? 1 : 0, t: core.t ? core.t() : 0 };
  }

  return { core, step, dispersion, band };
}

export default { createTuringAdapter };
