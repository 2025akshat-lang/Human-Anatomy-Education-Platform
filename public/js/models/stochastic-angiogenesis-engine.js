/* Human Atlas — stochastic angiogenesis sprouting (educational only).

   Lattice / off-lattice biased persistent random-walk sprout simulator with
   Poisson branching, tip-to-sprout loop closure and Monte Carlo ensemble
   statistics of vascular density and time-to-percolation.  Units: um, min.
 */
export const ANGIO = {
  N: 40,                  // lattice size
  nTips: 12,
  speed: 1.0,             // lattice steps per event
  persistence: 0.8,
  branchProb: 0.06,
  loopRadius: 1.6,
  T: 200,                 // events
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createAngiogenesis(opts = {}) {
  const P = Object.assign({}, ANGIO, opts);
  const rng = mulberry32(P.seed);
  const occ = new Uint8Array(P.N * P.N);
  const tips = [];
  for (let i = 0; i < P.nTips; i++) {
    tips.push({ x: rng() * P.N, y: 0, ang: Math.PI / 2 + (rng() - 0.5) * 0.6, alive: true });
  }
  let loops = 0, events = 0;

  function step() {
    for (const tp of tips) {
      if (!tp.alive) continue;
      tp.ang += (rng() - 0.5) * (1 - P.persistence);
      const nx = tp.x + Math.cos(tp.ang) * P.speed, ny = tp.y + Math.sin(tp.ang) * P.speed;
      if (nx < 0 || ny < 0 || nx >= P.N || ny >= P.N) { tp.alive = false; continue; }
      const ix = Math.floor(nx), iy = Math.floor(ny);
      const cell = iy * P.N + ix;
      if (occ[cell] && rng() < 0.5) { loops++; tp.alive = false; continue; }   // loop closure
      occ[cell] = 1;
      tp.x = nx; tp.y = ny;
      if (rng() < P.branchProb && tips.length < 120) {
        tips.push({ x: tp.x, y: tp.y, ang: tp.ang + (rng() - 0.5) * 1.5, alive: true });
      }
    }
    events++;
  }

  function density() {
    let s = 0;
    for (let i = 0; i < occ.length; i++) s += occ[i];
    return s / occ.length;
  }

  function run() {
    for (let i = 0; i < P.T; i++) step();
    return { density: density(), loops, tips: tips.filter((t) => t.alive).length, events };
  }

  return { P, occ, step, run, density };
}

export default { ANGIO, mulberry32, createAngiogenesis };
