/* Human Atlas — vascular–lymphatic interacting flow (educational only).

   Couples microvascular capillary filtration (transcapillary-exchange
   Michel–Weinbaum glycocalyx Starling law), interstitial compliance / pressure
   P_i and lymphatic-3d-cfd lymphangion pumping into a closed interstitial
   fluid balance  dV_i/dt = J_v - J_L.  Units: mmHg, mL/min.
 */
import { createTranscapillary } from './transcapillary-exchange-engine.js';
import { createLymphatic3D } from './lymphatic-3d-cfd-engine.js';

export const VLC = {
  Pi0: -2, compliance: 4, Vi0: 12, dt: 0.01, lymphaticScale: 1.0,
};

export function createVascularLymphatic(opts = {}) {
  const P = Object.assign({}, VLC, opts);
  const trans = createTranscapillary({});
  const lymph = createLymphatic3D({ nx: 16, ny: 8, nz: 4 });
  const S = { t: 0, Pi: P.Pi0, Vi: P.Vi0, Jv: 0, JL: 0, net: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    /* 1. capillary filtration with the glycocalyx Starling law */
    S.Jv = trans.netFiltration('glycocalyx');
    /* 2. lymphatic pumping (reused 3D lymphatic engine) */
    lymph.step(dt);
    S.JL = Math.abs(lymph.netFlow ? lymph.netFlow() : 0) * P.lymphaticScale;
    /* 3. closed interstitial fluid balance */
    S.net = S.Jv - S.JL;
    S.Vi += dt * S.net;
    S.Vi = Math.max(2, Math.min(40, S.Vi));
    /* interstitial compliance curve: P_i rises nonlinearly with volume */
    S.Pi = P.Pi0 + (S.Vi - P.Vi0) / P.compliance + Math.pow(Math.max(0, S.Vi - P.Vi0), 2) / 40;
    return { capillaryFiltration: S.Jv, lymphFlow: S.JL, interstitialPressure: S.Pi,
      interstitialVolume: S.Vi, netFluidBalance: S.net, t: S.t };
  }

  return { P, trans, lymph, S, step };
}

export default { VLC, createVascularLymphatic };
