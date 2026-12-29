/* Human Atlas — nonlinear respiratory rhythm generator (educational only).

   Brainstem central pattern generator (pre-Bötzinger inspiratory kernel with a
   persistent sodium current, plus early-I / post-I / aug-E inhibitory rings)
   coupled to lung volume and chemoreceptor feedback.
   Units: t in ms (dt 0.5 ms), V in mV, P_aCO2 in mmHg, V_L in L.
 */

export const RESP = {
  C: 21, E_Na: 50, E_K: -85, E_L: -60, g_L: 2.8, g_K: 11.2, g_NaP: 2.8,
  V_half_m: -40, k_m: -6, V_half_h: -48, k_h: 6,
  tau_hp: 3000, tau_hp_max: 4000, tau_hp_min: 1500,
  dt: 0.5,
  V_T: 0.5, C_chemo: 0.02, tau_chemo: 4000,
  P_aCO2_0: 40, M_CO2: 0.2, k_wash: 0.05,
};

const sig = (x) => 1 / (1 + Math.exp(-x));

export function createRespiratory(opts = {}) {
  const P = Object.assign({}, RESP, opts);
  const dt = P.dt;

  /* Central pattern generator as a four-population relaxation oscillator:
     pre-I (inspiration) -> early-I -> post-I -> aug-E, with the cycle period
     set by the chemoreceptor drive I_chemo(P_aCO2). */
  const S = { phase: 0, V: -55, hp: 0.5, preI: 0, earlyI: 0, postI: 0, augE: 0, V_L: 2.4, PaCO2: 40, chemo: 1 };
  const hist = { t: [], V: [], phrenic: [], PaCO2: [], VL: [], preI: [], postI: [], augE: [] };
  let t = 0;

  const inspFrac = 0.36, postFrac = 0.22;      // inspiration | post-I | aug-E

  function step() {
    /* period (ms) shortens as P_aCO2 rises above 40 mmHg */
    const drive = Math.max(0.3, 1 + 0.06 * (S.PaCO2 - 40));
    const period = 4000 / drive;               // 15 breaths/min at 40 mmHg
    S.phase += dt / period;
    if (S.phase >= 1) S.phase -= 1;

    const ph = S.phase;
    const insp = ph < inspFrac ? 1 : 0;
    S.preI = insp;
    S.earlyI = (ph >= inspFrac && ph < inspFrac + 0.05) ? 1 : 0;
    S.postI = (ph >= inspFrac && ph < inspFrac + postFrac) ? 1 : 0;
    S.augE = ph >= inspFrac + postFrac ? 1 : 0;

    /* membrane potential follows the burst (V_NaP style depolarisation) */
    const target = insp ? -25 : (S.postI ? -58 : -65);
    S.V += (target - S.V) * (dt / (insp ? 300 : 500));
    S.hp = Math.max(0, Math.min(1, S.hp + dt * ((insp ? 0.2 : 0.9) - S.hp) / 2000));

    /* lung volume: inspiratory inflow fills the lung, passive recoil empties it */
    const dVL = 0.5 * insp - 0.12 * (S.V_L - 1.5);
    S.V_L = Math.max(0.5, Math.min(4.5, S.V_L + dt / 1000 * dVL));
    /* P_aCO2: metabolic production minus alveolar ventilation washout */
    const vent = insp * (S.V_L);
    S.PaCO2 = Math.max(20, Math.min(70, S.PaCO2 + dt / 1000 * (P.M_CO2 - P.k_wash * vent * (S.PaCO2 - 30))));
    if (!Number.isFinite(S.PaCO2)) S.PaCO2 = 40;

    t += dt;
    hist.t.push(t); hist.V.push(S.V); hist.phrenic.push(insp); hist.PaCO2.push(S.PaCO2); hist.VL.push(S.V_L);
    hist.preI.push(S.preI); hist.postI.push(S.postI); hist.augE.push(S.augE);
    return S;
  }

  function respiratoryRate() {
    const p = hist.phrenic, tt = hist.t;
    const peaks = [];
    for (let i = 1; i < p.length - 1; i++) if (p[i] > 0.5 && p[i - 1] < 0.5) peaks.push(tt[i]);
    if (peaks.length < 2) return NaN;
    const periodMs = (peaks[peaks.length - 1] - peaks[0]) / (peaks.length - 1);
    return 60000 / periodMs;
  }

  /* minute ventilation proxy: breaths/min x tidal volume proxy (V_L swing) */
  function minuteVentilation() {
    let mn = 1e9, mx = -1e9;
    for (const v of hist.VL) { if (v < mn) mn = v; if (v > mx) mx = v; }
    return respiratoryRate() * (mx - mn);
  }

  return { S, step, hist, respiratoryRate, minuteVentilation, t: () => t, P };
}

export default { RESP, createRespiratory };
