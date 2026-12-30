/* Human Atlas — static lung pressure–volume curve (educational only).

   Sigmoid compliance curve  V(P_tp) = V_RV + (V_TLC - V_RV) / (1 + exp(-(P_tp - P0)/k))
   partitioning TV, IRV, ERV, RV, FRC, VC and TLC.  Units: L, cmH2O.
 */
export const LUNG = {
  V_RV: 1.2, V_TLC: 6.0,   // L
  P0: -5.0,                // cmH2O mid-point
  k: 5.0,                  // cmH2O slope factor
  P_FRC: -5.0,             // cmH2O end-expiratory pleural pressure
  P_TLC: 30.0,
};

export function lungVolume(Ptp, p = LUNG) {
  return p.V_RV + (p.V_TLC - p.V_RV) / (1 + Math.exp(-(Ptp - p.P0) / p.k));
}

export function createLungVolume(opts = {}) {
  const P = Object.assign({}, LUNG, opts);
  function partitions() {
    const V_RV = P.V_RV;
    const V_TLC = lungVolume(P.P_TLC, P);
    const V_FRC = lungVolume(P.P_FRC, P);
    const V_TV = lungVolume(P.P_FRC + 8, P) - V_FRC;
    return { RV: V_RV, FRC: V_FRC, TLC: V_TLC, VC: V_TLC - V_RV,
      TV: V_TV, IRV: V_TLC - V_FRC - V_TV, ERV: V_FRC - V_RV };
  }
  function curve(from = -30, to = 30, n = 60) {
    const out = [];
    for (let i = 0; i < n; i++) { const Pptp = from + (to - from) * i / (n - 1); out.push({ Ptp: Pptp, V: lungVolume(Pptp, P) }); }
    return out;
  }
  function compliance(Ptp) { return (lungVolume(Ptp + 0.5, P) - lungVolume(Ptp - 0.5, P)) / 1.0; }
  return { P, volume: (ptp) => lungVolume(ptp, P), partitions, curve, compliance };
}

export default { LUNG, lungVolume, createLungVolume };
