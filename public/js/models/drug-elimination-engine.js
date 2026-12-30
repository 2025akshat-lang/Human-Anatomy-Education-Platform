/* Human Atlas — conceptual pharmacokinetic elimination (educational only —
   a pure tracer-kinetics teaching model, no dosing guidance).

   1- and 2-compartment elimination ODEs comparing first-order linear
   clearance (dC/dt = -k_e C) with the saturable Michaelis–Menten transition
   (dC/dt = -V_max C / (K_m + C)).  Units: mg/L, h.
 */
export const PK = {
  C0: 100,              // mg/L initial concentration
  ke: 0.2,              // 1/h first-order rate constant
  Vmax: 5,              // mg/L/h maximal elimination rate
  Km: 10,               // mg/L half-saturation
  k12: 0.3, k21: 0.1,   // 1/h inter-compartment rates
  dt: 0.02,             // h
};

export function createDrugElimination(opts = {}) {
  const P = Object.assign({}, PK, opts);

  function linear(comp = 1) {
    const S = comp === 2 ? { C1: P.C0, C2: 0 } : { C: P.C0 };
    const trace = [];
    let t = 0;
    for (let i = 0; i < 2000; i++) {
      if (comp === 2) {
        const d1 = -P.ke * S.C1 - P.k12 * S.C1 + P.k21 * S.C2;
        const d2 = P.k12 * S.C1 - P.k21 * S.C2;
        S.C1 = Math.max(0, S.C1 + P.dt * d1); S.C2 = Math.max(0, S.C2 + P.dt * d2);
      } else S.C = Math.max(0, S.C + P.dt * (-P.ke * S.C));
      t += P.dt;
      trace.push({ t, C: comp === 2 ? S.C1 + S.C2 : S.C });
    }
    return trace;
  }

  function michaelis() {
    let C = P.C0, t = 0;
    const trace = [];
    for (let i = 0; i < 2000; i++) {
      C = Math.max(0, C + P.dt * (-P.Vmax * C / (P.Km + C)));
      t += P.dt;
      trace.push({ t, C });
    }
    return trace;
  }

  return { P, linear, michaelis };
}

export default { PK, createDrugElimination };
