/* Human Atlas — transcapillary fluid exchange (educational only).

   Axial capillary–tissue unit: N_x nodes over L_cap = 600 um, r_cap = 4 um.
   Classical Starling:            J_v/A = L_p [(P_c - P_i) - sigma (pi_c - pi_i)]
   Revised glycocalyx (Michel–Weinbaum):
     pi_g = pi_c (1 - sigma) / (1 - sigma exp(-Pe_g)),  Pe_g = J_v (1 - sigma) / P_d
     J_v/A = L_p [(P_c - P_i) - sigma (pi_c - pi_g)]
   Plasma oncotic pressure: Landis–Pappenheimer pi(C_p) = 2.1 C + 0.16 C^2 + 0.009 C^3
   (C_p in g/dL -> mmHg).
 */

export const TC = {
  Nx: 100, L_cap: 600e-6, r_cap: 4e-6,     // m
  P_a: 33, P_v: 13,                        // mmHg arteriolar / venular capillary pressure
  P_i: -2,                                 // mmHg interstitial pressure
  pi_i: 3.0,                               // mmHg interstitial oncotic pressure
  Cp0: 6.0,                                // g/dL plasma protein at the arteriolar end
  sigma: 0.9,                              // reflection coefficient
  Lp: 0.05,                                // hydraulic conductance (a.u.)
  Pd: 5.0e-6,                              // protein permeability (a.u.)
  Q0: 1.0,                                 // normalised axial plasma flow
};

export const oncotic = (C) => 2.1 * C + 0.16 * C * C + 0.009 * C * C * C;

/* Classical Starling flux (per area, a.u.) */
export function classicalFlux(Pc, piC, P) {
  return P.Lp * ((Pc - P.P_i) - P.sigma * (piC - P.pi_i));
}

/* Revised glycocalyx flux: the Michel–Weinbaum no-absorption steady state is the
   largest J >= 0 solving J = L_p [(P_c - P_i) - sigma (pi_c - pi_g(J))], with
   pi_g(J) falling as the cleft Peclet number rises. Solved by bisection. */
export function glycocalyxFlux(Pc, piC, P) {
  const f = (J) => {
    const Pe = J * (1 - P.sigma) / P.Pd;
    const piG = Math.abs(Pe) < 1e-9 ? piC : piC * (1 - P.sigma) / (1 - P.sigma * Math.exp(-Pe));
    return P.Lp * ((Pc - P.P_i) - P.sigma * (piC - piG));
  };
  if (f(0) <= 0) return f(0);               /* no positive root: fall back */
  let lo = 0, hi = 1e-3;
  for (let k = 0; k < 60 && f(hi) > hi; k++) hi *= 2;
  if (f(hi) > hi) return f(hi);
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > mid) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

export function createTranscapillary(opts = {}) {
  const P = Object.assign({}, TC, opts);
  const Nx = P.Nx;

  /* axial profile: P_c(x) linear, plasma protein concentrates as fluid filters */
  function profile(model = 'classical') {
    const Pc = new Array(Nx), Cp = new Array(Nx), piC = new Array(Nx), Jv = new Array(Nx);
    const flux = model === 'glycocalyx' ? glycocalyxFlux : classicalFlux;
    let Q = P.Q0;
    const perimeter = 2 * Math.PI * P.r_cap;
    for (let i = 0; i < Nx; i++) {
      const x = i / (Nx - 1);
      Pc[i] = P.P_a + (P.P_v - P.P_a) * x;
      Cp[i] = P.Cp0 * (P.Q0 / Math.max(Q, 0.2 * P.Q0));
      piC[i] = oncotic(Cp[i]);
      Jv[i] = flux(Pc[i], piC[i], P);
      /* axial flow falls as fluid is filtered out */
      Q -= Jv[i] * perimeter * (P.L_cap / (Nx - 1)) * 1e3;
      if (!Number.isFinite(Q)) Q = P.Q0;
    }
    const total = Jv.reduce((a, b) => a + b, 0) / Nx;
    return { Pc, Cp, piC, Jv, total };
  }

  function netFiltration(model = 'classical') { return profile(model).total; }

  return { P, profile, netFiltration };
}

export default { TC, oncotic, classicalFlux, glycocalyxFlux, createTranscapillary };
