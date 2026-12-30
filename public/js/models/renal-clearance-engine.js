/* Human Atlas — renal clearance (educational only).

   Mass-balance urinary clearance  C_x = (U_x * V_dot) / P_x  partitioning the
   filtered load into tubular reabsorption and tubular secretion for inulin-like
   (pure filtration), PAH-like (filtration + secretion) and glucose-like
   (filtration + reabsorption) tracers.  Units: mL/min, mg/dL, mL/min.
 */
export const CLEAR = {
  GFR: 125,           // mL/min
  Vdot: 1.0,          // mL/min urine flow
  P_x: 1.0,           // mg/dL plasma concentration
  transportMax: 0.6,  // mg/min transport capacity
  kmT: 2.0,           // mg/dL half-saturation
};

export function clearance(Ux, Vdot, Px) { return (Ux * Vdot) / Math.max(Px, 1e-9); }

export function createClearance(opts = {}) {
  const P = Object.assign({}, CLEAR, opts);

  function tracer(kind = 'inulin', Px = P.P_x) {
    const filtered = P.GFR * Px;                               // mg/min
    let reabs = 0, secret = 0;
    if (kind === 'glucose') reabs = Math.min(filtered, P.transportMax * Px / (P.kmT + Px));
    if (kind === 'PAH') secret = Math.min(P.transportMax, P.transportMax * Px / (P.kmT + Px)) * 0.9;
    const excreted = Math.max(0, filtered - reabs + secret);
    const Ux = excreted / P.Vdot;
    return { kind, filtered, reabs, secret, excreted, Ux, clearance: clearance(Ux, P.Vdot, Px) };
  }

  return { P, tracer, clearance };
}

export default { CLEAR, clearance, createClearance };
