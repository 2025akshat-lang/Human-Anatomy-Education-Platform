/* Human Atlas — stochastic RBC deformation (educational only).

   Stochastic thermal membrane undulation + shear-flow shape-state sampler
   (discocyte, echinocyte, stomatocyte, parachute, slipper) tracking the
   deformability index (DI) distribution across a heterogeneous RBC population.
   Units: um, Pa, dimensionless DI.
 */
export const RBC_DEFORM = {
  N: 500,
  meanDI: 0.45, sdDI: 0.10,
  shear: 2.0,              // Pa wall shear stress
  thermalAmp: 0.05,        // membrane undulation amplitude (um)
  states: ['discocyte', 'echinocyte', 'stomatocyte', 'parachute', 'slipper'],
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

/* shape state from deformability index and shear */
export function shapeState(DI, shear) {
  if (shear > 1.5 && DI > 0.5) return 'parachute';
  if (shear > 1.5) return 'slipper';
  if (DI < 0.25) return 'echinocyte';
  if (DI < 0.4) return 'stomatocyte';
  return 'discocyte';
}

export function createRBCPopulation(opts = {}) {
  const P = Object.assign({}, RBC_DEFORM, opts);
  const rng = mulberry32(P.seed);
  const DI = new Float32Array(P.N);
  const state = new Array(P.N);
  for (let i = 0; i < P.N; i++) {
    const base = P.meanDI + P.sdDI * gauss(rng);
    DI[i] = Math.max(0, Math.min(1, base + P.thermalAmp * (rng() - 0.5)));
    state[i] = shapeState(DI[i], P.shear);
  }
  function summary() {
    let m = 0;
    for (let i = 0; i < P.N; i++) m += DI[i];
    m /= P.N;
    let va = 0;
    for (let i = 0; i < P.N; i++) va += (DI[i] - m) ** 2;
    const counts = {};
    for (const s of P.states) counts[s] = 0;
    for (const s of state) counts[s] = (counts[s] || 0) + 1;
    return { meanDI: m, sdDI: Math.sqrt(va / P.N), counts };
  }
  return { P, DI, state, summary };
}

export default { RBC_DEFORM, mulberry32, gauss, shapeState, createRBCPopulation };
