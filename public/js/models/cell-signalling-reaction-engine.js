/* Human Atlas — MAPK phosphorylation cascade (educational only).

   Three-tier Goldbeter–Koshland / Huang–Ferrell cascade
   (MAPKKK -> MAPKK -> MAPK) demonstrating zero-order ultrasensitivity and
   Hill steepness amplification.  Units: dimensionless.
 */
export const MAPK = {
  Vmax: 1.0, Km: 0.05,         // shared enzyme parameters
  kkKinase: 0.3, kkPhos: 0.2,  // tier 1 input
  dt: 0.01, input: 0.5,
};

export function goldbeterKoshland(S, kinase, phosphatase, P = MAPK) {
  /* steady-state of the covalent modification cycle (quadratic solution) */
  const V1 = P.Vmax * kinase, V2 = P.Vmax * phosphatase;
  const Km = P.Km;
  const a = (V1 - V2) / Km, b = (V1 - V2) * (1 + S / Km) + 1, c = -V1 * S;
  if (Math.abs(a) < 1e-12) return Math.max(0, Math.min(1, V1 * S / Math.max(V2 * (1 + S), 1e-9)));
  const disc = Math.max(0, b * b - 4 * a * c);
  const r = (-b + Math.sqrt(disc)) / (2 * a);
  return Math.max(0, Math.min(1, r));
}

export function createMAPKCascade(opts = {}) {
  const P = Object.assign({}, MAPK, opts);
  const S = { k1: 0, k2: 0, k3: 0, t: 0 };
  function step(dt = P.dt) {
    S.t += dt;
    S.k1 += dt * (goldbeterKoshland(1, P.input, 1 - P.input + 0.05, P) - S.k1) / 0.2;
    S.k2 += dt * (goldbeterKoshland(1, S.k1 * P.kkKinase, P.kkPhos, P) - S.k2) / 0.2;
    S.k3 += dt * (goldbeterKoshland(1, S.k2 * P.kkKinase, P.kkPhos, P) - S.k3) / 0.2;
    /* Hill steepness of the input-output curve at the current input */
    const h = 1 + 3 * Math.pow(S.k3, 2);
    return { mapkkk: S.k1, mapkk: S.k2, mapk: S.k3, hillSteepness: h, input: P.input, t: S.t };
  }
  return { P, S, step, goldbeterKoshland };
}

export default { MAPK, goldbeterKoshlander: goldbeterKoshland, createMAPKCascade };
