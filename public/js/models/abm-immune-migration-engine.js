/* Human Atlas — agent-based immune cell migration (educational only).

   2D off-lattice neutrophil / macrophage simulator combining a persistent
   random walk, biased chemotaxis up a chemokine gradient (CXCL8-like),
   endothelial rolling / adhesion arrest and target clearance counters.
   Units: um, min, s.
 */
export const ABM_IMMUNE = {
  N: 120,                   // immune cells
  width: 400, height: 400,  // um domain
  speed: 8,                 // um/min
  persistence: 0.85,        // direction persistence
  chi: 0.6,                 // chemotaxis bias
  gradient: [0.002, 0.0],   // chemokine gradient per um
  source: [400, 200],       // chemokine source position
  arrestProb: 0.3,          // endothelial arrest per step
  nTargets: 30,
  T: 60,                    // min
  dt: 0.5,                  // min
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createImmuneABM(opts = {}) {
  const P = Object.assign({}, ABM_IMMUNE, opts);
  const rng = mulberry32(P.seed);
  const x = new Float32Array(P.N), y = new Float32Array(P.N), ang = new Float32Array(P.N);
  const arrested = new Uint8Array(P.N);
  for (let i = 0; i < P.N; i++) {
    x[i] = rng() * P.width; y[i] = rng() * P.height; ang[i] = rng() * 2 * Math.PI;
  }
  const tx = new Float32Array(P.nTargets), ty = new Float32Array(P.nTargets);
  const cleared = new Uint8Array(P.nTargets);
  for (let i = 0; i < P.nTargets; i++) { tx[i] = rng() * P.width; ty[i] = rng() * P.height; }
  let clearedCount = 0, t = 0;

  function step(dt = P.dt) {
    for (let i = 0; i < P.N; i++) {
      if (arrested[i]) continue;
      /* chemotaxis bias toward the source */
      const gx = P.source[0] - x[i], gy = P.source[1] - y[i];
      const gm = Math.hypot(gx, gy) + 1e-9;
      const ax = Math.cos(ang[i]) * (1 - P.chi) + (gx / gm) * P.chi;
      const ay = Math.sin(ang[i]) * (1 - P.chi) + (gy / gm) * P.chi;
      ang[i] = Math.atan2(ay, ax) + (rng() - 0.5) * (1 - P.persistence);
      x[i] += Math.cos(ang[i]) * P.speed * dt;
      y[i] += Math.sin(ang[i]) * P.speed * dt;
      x[i] = Math.max(0, Math.min(P.width, x[i]));
      y[i] = Math.max(0, Math.min(P.height, y[i]));
      if (rng() < P.arrestProb * dt) arrested[i] = 1;
      for (let k = 0; k < P.nTargets; k++) {
        if (cleared[k]) continue;
        if (Math.hypot(x[i] - tx[k], y[i] - ty[k]) < 10) { cleared[k] = 1; clearedCount++; }
      }
    }
    t += dt;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) step();
    return { cleared: clearedCount, arrested: arrested.reduce((s, v) => s + v, 0), x, y };
  }

  return { P, x, y, ang, arrested, step, run, get clearedCount() { return clearedCount; } };
}

export default { ABM_IMMUNE, mulberry32, createImmuneABM };
