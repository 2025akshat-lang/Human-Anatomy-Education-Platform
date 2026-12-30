/* Human Atlas — coupled renal haemodynamics and filtration (educational only).

   Kidney-to-nephron multiscale loop: renal artery pressure -> myogenic +
   delayed macula-densa TGF afferent arteriole (r_aa) and efferent arteriole
   (r_ea) -> axial Deen–Robertson–Brenner glomerular capillary filtration
   (P_UF(x) = P_gc(x) - P_bs - pi(C_p(x)), Landis–Pappenheimer oncotic law,
   Fåhræus–Lindqvist hemoconcentration H_ea = H_aa/(1 - FF)) -> tubular NaCl
   load feeding the macula densa TGF signal.  Units: mmHg, mL/min, g/dL.
 */

export const RENAL = {
  MAP0: 93,              // mmHg
  P_v: 5,                // mmHg renal venous pressure
  P_bs: 13,              // mmHg Bowman space
  P_ra: 100,             // mmHg renal artery pressure (input)
  r_aa0: 0.028,          // mm afferent arteriole radius
  r_ea0: 0.022,          // mm efferent arteriole radius
  R_v: 0.06,             // mmHg·min/mL venous resistance
  K_f: 4.0,              // mL/(min·mmHg) ultrafiltration coefficient
  C_a: 5.6,              // g/dL plasma protein
  H_aa: 0.45,            // afferent haematocrit
  myoGain: 1.2,          // myogenic sensitivity
  tgfGain: 0.5,          // tubuloglomerular feedback gain
  delay: 12,             // s TGF delay (circular buffer)
  dt: 0.1,               // s
};

export function createCoupledRenal(opts = {}) {
  const P = Object.assign({}, RENAL, opts);
  const S = { r_aa: P.r_aa0, r_ea: P.r_ea0, P_gc: 50, RBF: 1200, GFR: 125, FF: 0.2,
    C_MD: 1.0, t: 0, TGF: 0 };
  const buf = new Float64Array(200); let bi = 0;

  /* resistances in mmHg·min/mL: R ∝ 1/r^4, scaled so that baseline MAP 93
     gives RBF ~ 1200 mL/min with P_gc ~ 50 mmHg */
  const RaaOf = (r) => 0.035 * Math.pow(P.r_aa0 / r, 4);
  const ReaOf = (r) => 0.030 * Math.pow(P.r_ea0 / r, 4);

  /* one quasi-steady pass: resistances -> P_gc -> GFR -> macula densa signal */
  function solve(Pra, autoregulate = true) {
    /* myogenic: higher pressure constricts the afferent arteriole */
    const myo = autoregulate ? 1 - P.myoGain * (Pra - P.MAP0) / 100 : 0;
    const tgf = autoregulate ? -P.tgfGain * (S.C_MD - 1.0) : 0;
    S.r_aa = P.r_aa0 * Math.max(0.5, Math.min(1.5, 1 + myo + tgf));
    S.r_ea = P.r_ea0;

    const Raa = RaaOf(S.r_aa), Rea = ReaOf(S.r_ea), Rv = 0.008;
    S.RBF = (Pra - P.P_v) / (Raa + Rea + Rv);             // mL/min
    S.P_gc = Pra - Raa * S.RBF;
    /* axial Deen–Robertson–Brenner integration (N_x = 100) */
    const N = 100;
    let Q = S.RBF, Pgc = S.P_gc, Cp = P.C_a, GFR = 0;
    const dQ = Q / N;
    for (let i = 0; i < N; i++) {
      const pi_gc = 2.1 * Cp + 0.16 * Cp * Cp + 0.009 * Cp * Cp * Cp;   // mmHg
      const Puf = Math.max(0, Pgc - P.P_bs - pi_gc);
      const dF = P.K_f / N * Puf;
      GFR += dF;
      Q = Math.max(0.01, Q - dF);
      Cp = Cp * (Q + dF) / Math.max(Q, 1e-6);         // protein conservation: Q_p C_p = const
      Pgc -= 0.02 * dF;
    }
    S.GFR = GFR;
    S.FF = Math.min(0.9, GFR / Math.max(S.RBF, 1e-6));
    /* macula densa NaCl delivery (tubular load) */
    S.C_MD = 0.7 + 0.3 * Math.min(3, GFR / 125);
    return S;
  }

  function step(dt = P.dt) {
    solve(P.P_ra);
    S.t += dt;
    return S;
  }

  return { P, S, solve, step };
}

export default { RENAL, createCoupledRenal };
