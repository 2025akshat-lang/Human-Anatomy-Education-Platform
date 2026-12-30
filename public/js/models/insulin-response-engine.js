/* Human Atlas — biphasic beta-cell insulin secretion (educational only).

   Rapid first-phase docked-granule pool + slower second-phase synthesis /
   mobilization pool.  Units: mU/L, mmol/L, min.
 */
export const INSULIN = {
  G0: 5.0,                // mmol/L basal glucose
  kmG: 6.0,               // mmol/L half-saturation
  firstPool: 100,         // docked granules (mU/L equivalent)
  firstRate: 0.25,        // 1/min
  secondRate: 0.05,       // 1/min
  basalSecretion: 0.5,    // mU/L/min
  clearance: 0.15,        // 1/min
  dt: 0.5,                // min
};

export function createInsulinResponse(opts = {}) {
  const P = Object.assign({}, INSULIN, opts);
  const S = { pool1: P.firstPool, pool2: 1.0, I: 8, t: 0 };

  function step(G, dt = P.dt) {
    const stim = Math.max(0, G - P.G0) / (P.kmG + Math.max(0, G - P.G0));
    const rel1 = P.firstRate * S.pool1 * stim;
    const rel2 = P.secondRate * S.pool2 * stim;
    S.pool1 = Math.max(0, S.pool1 - rel1 * dt);
    S.pool2 = Math.max(0, Math.min(3, S.pool2 + dt * (stim - 0.5 * (S.pool2 - 1))));
    const secretion = rel1 + rel2 + P.basalSecretion;
    S.I = Math.max(0, S.I + dt * (secretion - P.clearance * S.I));
    S.t += dt;
    return { I: S.I, rel1, rel2 };
  }

  return { P, S, step };
}

export default { INSULIN, createInsulinResponse };
