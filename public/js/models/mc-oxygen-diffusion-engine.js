/* Human Atlas — Monte Carlo oxygen diffusion from capillaries (educational only).

   3D random-walk O2 packet simulator radiating from discrete Krogh capillary
   cylinders into consuming tissue (Michaelis–Menten sink probability),
   estimating the hypoxic volume fraction (P_O2 < threshold) across capillary
   spacing.  Units: um, mmHg, s.
 */
export const MCO2 = {
  nCap: 4,
  spacing: 40,            // um inter-capillary distance
  nPackets: 3000,
  D: 1500,                // um^2/s effective O2 diffusivity
  P_cap: 95,              // mmHg capillary PO2
  P50: 26,                // mmHg half-saturation of the sink
  consumption: 0.4,       // per-step sink probability
  threshold: 10,          // mmHg hypoxia threshold
  dt: 0.002,              // s
  steps: 200,
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function gauss(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function createMCOxygen(opts = {}) {
  const P = Object.assign({}, MCO2, opts);
  const rng = mulberry32(P.seed);
  const caps = [];
  for (let i = 0; i < P.nCap; i++) caps.push({ x: i * P.spacing, y: 0 });

  function run() {
    const sdt = Math.sqrt(2 * P.D * P.dt);
    let hypoxic = 0, total = 0;
    for (let p = 0; p < P.nPackets; p++) {
      const cap = caps[Math.floor(rng() * caps.length)];
      let x = cap.x + (rng() - 0.5) * 4, y = cap.y + (rng() - 0.5) * 4;
      let po2 = P.P_cap;
      for (let s = 0; s < P.steps; s++) {
        x += sdt * gauss(rng); y += sdt * gauss(rng);
        /* Michaelis–Menten consumption */
        po2 -= P.consumption * po2 / (P.P50 + po2) * 5;
        if (po2 <= 0) break;
      }
      total++;
      if (po2 < P.threshold) hypoxic++;
    }
    return { hypoxicFraction: hypoxic / Math.max(total, 1) };
  }

  return { P, caps, run };
}

export default { MCO2, mulberry32, gauss, createMCOxygen };
