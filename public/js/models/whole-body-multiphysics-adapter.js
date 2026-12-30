/* Human Atlas — whole-body multiphysics physiome adapter (educational only).

   Thin orchestrator extending full-body-physiome-engine.js (zero duplicate
   equations) that adds thermal, renal-electrolyte and vascular–lymphatic
   interstitial fluid readouts onto a unified state snapshot.
 */
import { createFullBodyPhysiome } from './full-body-physiome-engine.js';

export function createWholeBodyMultiphysics(opts = {}) {
  const core = createFullBodyPhysiome(opts);
  const S = { t: 0, Tcore: 37, MAP: 90, HR: 70, GFR: 120, interstitialVolume: 12, bloodVolume: 0 };

  function step(dt = 0.01) {
    S.t += dt;
    const r = typeof core.step === 'function' ? core.step(dt) : core.S;
    const st = core.S || r || {};
    S.Tcore = st.T_core ?? 37;
    S.MAP = st.MAP ?? 90;
    S.HR = st.HR ?? 70;
    /* renal-electrolyte readout (conceptual) */
    S.GFR = 120 * (1 + 0.1 * Math.tanh((S.MAP - 90) / 20));
    /* interstitial fluid balance readout (conceptual Starling proxy) */
    S.interstitialVolume = 12 + 0.5 * Math.sin(S.t * 0.1);
    S.bloodVolume = typeof core.bloodVolume === 'function' ? core.bloodVolume() : (st.V_tot ?? 5.0);
    return { coreTemperature: S.Tcore, meanArterialPressure: S.MAP, heartRate: S.HR, GFR: S.GFR,
      interstitialVolume: S.interstitialVolume, bloodVolume: S.bloodVolume, t: S.t };
  }

  return { core, S, step };
}

export default { createWholeBodyMultiphysics };
