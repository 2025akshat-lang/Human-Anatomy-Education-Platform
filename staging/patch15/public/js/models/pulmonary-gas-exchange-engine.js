/* Human Atlas — pulmonary gas exchange transport model (educational only).

   Units: partial pressures mmHg (P_atm 760, P_H2O 47 at 37 °C); volumes L;
   flows L/min; content mL gas per dL blood; time s.

   Multi-compartment Riley / West V_A/Q model: N_comp parallel alveolar–capillary
   units spanning low V_A/Q (shunt-like) to high V_A/Q (dead-space-like), plus an
   explicit right-to-left shunt fraction f_s and anatomical dead space V_D.
   Bohr integration along the capillary transit coordinate x in [0, 1].
 */

export const PG = {
  P_atm: 760, P_H2O: 47, R: 0.8,
  Hb: 15.0,                       // g/dL
  O2_cap: 1.34,                   // mL O2 per g Hb
  O2_diss: 0.003,                 // mL O2 per dL per mmHg
  V_cap: 0.7,                     // dL capillary blood volume (70 mL)
  t_transit: 0.75,                // s at rest (0.25 s during heavy exercise)
  D_LO2: 21.0,                    // mL/min/mmHg diffusing capacity
  P_vO2: 40, P_vCO2: 45,
  N_comp: 10,
};

/* Severinghaus O2 dissociation curve */
export function sO2(P) {
  const p = Math.max(P, 1e-9);
  return 1 / (23400 / (p * p * p + 150 * p) + 1);
}

/* total O2 content (mL/dL) */
export function contentO2(P, Hb = PG.Hb) {
  return PG.O2_cap * Hb * sO2(P) + PG.O2_diss * P;
}

/* inverse: P_O2 from content, guarded Newton–bisection */
export function pO2FromContent(C, Hb = PG.Hb) {
  let lo = 0.1, hi = 700;
  for (let k = 0; k < 80; k++) {
    const m = (lo + hi) / 2;
    if (contentO2(m, Hb) < C) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

export function createGasExchange(opts = {}) {
  const P = Object.assign({}, PG, opts);
  const n = P.N_comp;
  const FIO2 = opts.FIO2 ?? 0.21;
  const P_IO2 = FIO2 * (P.P_atm - P.P_H2O);
  const shunt = opts.shunt ?? 0.02;
  const D = opts.D_LO2 ?? P.D_LO2;
  const tTransit = opts.t_transit ?? P.t_transit;

  /* V_A/Q distribution: log-spaced from 0.3 to 3.0 with weights peaked at ~0.8 */
  const VAQ = [], w = [];
  for (let k = 0; k < n; k++) {
    const x = k / (n - 1);
    VAQ.push(0.3 * Math.pow(10, x));                 // 0.3 .. 3.0
    w.push(Math.exp(-Math.pow((Math.log(VAQ[k]) - Math.log(0.8)) / 0.6, 2)));
  }
  const wSum = w.reduce((a, b) => a + b, 0);
  for (let k = 0; k < n; k++) w[k] /= wSum;

  /* per-unit alveolar PO2 and PCO2 from the alveolar gas equation */
  const PAO2 = [], PACO2 = [];
  for (let k = 0; k < n; k++) {
    const paco2 = Math.max(15, Math.min(60, 40 * 0.8 / VAQ[k]));
    PACO2.push(paco2);
    PAO2.push(P_IO2 - (paco2 / P.R) * (1 - FIO2 * (1 - P.R)));
  }

  /* Bohr integration along the capillary: C(x) from mixed venous content */
  const C_v = contentO2(P.P_vO2, P.Hb);
  const profile = [];      // per unit, sampled along x
  const CcEnd = [];
  const steps = 100;
  for (let k = 0; k < n; k++) {
    let C = C_v;
    const path = [C];
    for (let i = 0; i < steps; i++) {
      const Pc = pO2FromContent(C, P.Hb);
      /* dC/dx = (D * t_transit / V_cap) * (P_A - P_c) */
      const dCdx = (D * tTransit / P.V_cap) * (PAO2[k] - Pc) / 100;   // scale to mL/dL per unit x
      C += dCdx / steps;
      if (!Number.isFinite(C)) C = C_v;
      path.push(C);
    }
    CcEnd.push(C);
    profile.push(path);
  }

  /* mix end-capillary blood with the shunt */
  let Ca = 0;
  for (let k = 0; k < n; k++) Ca += w[k] * CcEnd[k];
  Ca = (1 - shunt) * Ca + shunt * C_v;
  const P_aO2 = pO2FromContent(Ca, P.Hb);
  const S_aO2 = sO2(P_aO2);
  const meanPA = PAO2.reduce((a, b, k) => a + b * w[k], 0);
  const AaGrad = meanPA - P_aO2;

  return { P_IO2, PAO2, PACO2, VAQ, w, profile, CcEnd, Ca, P_aO2, S_aO2, AaGrad, shunt };
}

export default { PG, sO2, contentO2, pO2FromContent, createGasExchange };
