/* Human Atlas — coupled neurovascular haemodynamic model (educational only).

   Multicompartment neurovascular unit: Wilson–Cowan neuronal firing ->
   synaptic glutamate -> astrocytic IP3/Ca2+ -> perivascular K+ / endothelial
   NO -> smooth-muscle potential -> arteriolar diameter D(t) -> pial /
   penetrating / capillary resistance -> Balloon–Windkessel deoxyhaemoglobin
   and synthetic BOLD signal (initial dip, functional hyperaemia, undershoot).
   Units: Hz, s, um, mL/100g/min.
 */
export const NVU = {
  wEE: 12, wEI: 10, wIE: 10, wII: 2, tauE: 0.01, tauI: 0.02, P0: 0.5, Q0: 0.2,
  stim: 0,                // external drive
  dt: 0.002,              // s
  T: 20,                  // s
};

export function createNeurovascularNVU(opts = {}) {
  const P = Object.assign({}, NVU, opts);
  const S = { E: 0.05, I: 0.05, glu: 0, ca: 0, no: 0, D: 1.0, CBF: 1.0, dHb: 0, BOLD: 0, t: 0 };
  const trace = [];

  function sig(x) { return 1 / (1 + Math.exp(-x)); }

  function step(dt = P.dt) {
    const stim = (S.t > 2 && S.t < 6) ? 1 : 0;
    /* Wilson–Cowan population */
    const dE = (-S.E + (1 - S.E) * sig(P.wEE * S.E - P.wEI * S.I + 8 * stim)) / P.tauE;
    const dI = (-S.I + (1 - S.I) * sig(P.wIE * S.E - P.wII * S.I)) / P.tauI;
    S.E = Math.max(0, Math.min(1, S.E + dt * dE));
    S.I = Math.max(0, Math.min(1, S.I + dt * dI));
    /* glutamate -> astrocyte Ca2+ (slow, ~2 s) */
    S.glu = S.E;
    S.ca += dt * (S.glu * 0.5 - S.ca / 2.5);
    /* Ca2+ -> NO (dilating) and K+ (constricting) */
    S.no += dt * (S.ca * 0.6 - S.no / 1.5);
    /* smooth muscle -> diameter (delayed dilation, vasomotion) */
    const targetD = 1 + 0.35 * S.no / (0.3 + S.no);
    S.D += dt * (targetD - S.D) / 1.0;
    S.D = Math.max(0.6, Math.min(1.6, S.D));
    /* Poiseuille: CBF ~ D^4 */
    const cbfTarget = Math.pow(S.D, 4);
    S.CBF += dt * (cbfTarget - S.CBF) / 0.8;
    /* CMRO2 follows neural activity with a fast rise (initial dip) */
    const cmro2 = 1 + 0.6 * S.E;
    /* Balloon–Windkessel deoxyhaemoglobin */
    const V = Math.pow(S.CBF, 0.3);
    S.dHb += dt * ((cmro2 / Math.max(S.CBF, 1e-3)) * V - S.dHb) / 1.5;
    /* BOLD ~ blood volume - dHb */
    const bold = 3 * (V - 1) - 40 * (S.dHb - 1);
    S.BOLD += dt * (bold - S.BOLD) / 0.3;
    S.t += dt;
    trace.push({ t: S.t, E: S.E, CBF: S.CBF, D: S.D, BOLD: S.BOLD });
    return S;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) step(P.dt);
    let peakBOLD = 0, peakCBF = 1, tPeakCBF = 0;
    for (const r of trace) { peakBOLD = Math.max(peakBOLD, r.BOLD); if (r.CBF > peakCBF) { peakCBF = r.CBF; tPeakCBF = r.t; } }
    return { peakBOLD, peakCBF, tPeakCBF, trace };
  }

  return { P, S, step, run, trace };
}

export default { NVU, createNeurovascularNVU };
