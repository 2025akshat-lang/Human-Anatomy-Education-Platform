/* Human Atlas — Starling forces and the oedema safety factor (educational only).
   Interstitial compliance knee + lymphatic flow safety factor. Units: mmHg, mL/min. */
export const STARLING = { Pc: 17, Pi: 3, piP: 25, piI: 8, Kf: 0.5, lymphMax: 4, lymph: 1, dt: 0.1 };
export function createStarlingEdema(opts = {}) {
  const P = Object.assign({}, STARLING, opts);
  const S = { filtration: 0, lymph: P.lymph, interstitialVolume: 0, t: 0 };
  function step(dt = P.dt) {
    const nfp = (P.Pc - P.Pi) - (P.piP - P.piI);              // net filtration pressure
    S.filtration = P.Kf * nfp;
    /* lymph flow rises with interstitial volume, capped at the safety factor limit */
    S.lymph = Math.min(P.lymphMax, P.lymph + 0.2 * Math.max(0, S.interstitialVolume));
    S.interstitialVolume += dt * (S.filtration - S.lymph) * 0.1;
    S.interstitialVolume = Math.max(0, S.interstitialVolume);
    S.t += dt;
    return { netFiltration: nfp, filtration: S.filtration, lymphFlow: S.lymph, interstitialVolume: S.interstitialVolume, t: S.t };
  }
  return { P, S, step };
}
export default { STARLING, createStarlingEdema };
