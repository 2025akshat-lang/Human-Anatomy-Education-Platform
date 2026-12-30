/* Human Atlas — alveolar–capillary oxygen diffusion (educational only).

   Roughton–Forster membrane + capillary resistance:
       1 / D_LO2 = 1 / D_M + 1 / (theta * V_c)
   with capillary PO2 integrated along the transit time t_c.  Units: mL O2 /
   (min·mmHg), s, mmHg.
 */
export const MEMBRANE = {
  D_M: 60,               // mL O2/(min·mmHg) membrane diffusing capacity
  theta: 1.5,            // mL O2/(min·mmHg·mL blood) reaction rate
  V_c: 80,               // mL capillary blood volume
  P_AO2: 100,            // mmHg alveolar PO2
  P_vO2: 40,             // mmHg mixed venous PO2
  t_c: 0.75,             // s capillary transit time
  Hb: 15,                // g/dL
  dt: 0.005,             // s
};

export function dlO2(p = MEMBRANE) {
  return 1 / (1 / p.D_M + 1 / (p.theta * p.V_c));
}

export function createMembraneDiffusion(opts = {}) {
  const P = Object.assign({}, MEMBRANE, opts);

  function transit() {
    const D = dlO2(P);
    /* dPO2/dt = (D * (P_A - P_c)) / (capillary O2 capacity) */
    const cap = 1.34 * P.Hb / 100;                       // mL O2/dL per mmHg-scale capacity proxy
    let Pc = P.P_vO2;
    const n = Math.round(P.t_c / P.dt);
    const trace = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      Pc += P.dt * D * (P.P_AO2 - Pc) / Math.max(cap * 100, 1e-6);
      Pc = Math.max(0, Math.min(P.P_AO2, Pc));
      trace[i] = Pc;
    }
    return { D, endCapillaryPO2: Pc, trace };
  }

  return { P, dlO2: () => dlO2(P), transit };
}

export default { MEMBRANE, dlO2, createMembraneDiffusion };
