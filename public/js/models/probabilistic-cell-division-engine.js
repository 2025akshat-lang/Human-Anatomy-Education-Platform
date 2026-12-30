/* Human Atlas — probabilistic cell division / branching process (educational only).

   Age-structured branching process (G1 -> S -> G2 -> M Erlang/Gamma dwell
   times) with asymmetric fate allocation (symmetric renewal, asymmetric
   division, differentiation); tracks clone-size distributions and extinction.
   Units: hours, cells.
 */
export const DIVISION = {
  cycleMean: 18,           // h mean cell-cycle time
  cycleShape: 4,           // Erlang shape (number of phases)
  pSymmetric: 0.3,         // P(stem -> 2 stem)
  pAsymmetric: 0.5,        // P(stem -> stem + differentiated)
  pDifferentiate: 0.2,     // P(stem -> 2 differentiated)
  initialCells: 1,
  T: 72,                   // h
  dt: 0.5,                 // h
  seed: 12345,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function gammaSample(shape, scale, rng) {
  let s = 0;
  for (let i = 0; i < shape; i++) s += -Math.log(Math.max(rng(), 1e-12)) * scale;
  return s;
}

export function createCellDivision(opts = {}) {
  const P = Object.assign({}, DIVISION, opts);
  const rng = mulberry32(P.seed);
  const scale = P.cycleMean / P.cycleShape;
  let cells = [];       // remaining cycle time per stem cell
  for (let i = 0; i < P.initialCells; i++) cells.push(gammaSample(P.cycleShape, scale, rng));
  let differentiated = 0, t = 0;

  function step(dt = P.dt) {
    for (let i = cells.length - 1; i >= 0; i--) {
      cells[i] -= dt;
      if (cells[i] <= 0) {
        const r = rng();
        cells.splice(i, 1);
        if (r < P.pSymmetric) { cells.push(gammaSample(P.cycleShape, scale, rng), gammaSample(P.cycleShape, scale, rng)); }
        else if (r < P.pSymmetric + P.pAsymmetric) { cells.push(gammaSample(P.cycleShape, scale, rng)); differentiated += 1; }
        else differentiated += 2;
      }
    }
    t += dt;
    return { stems: cells.length, differentiated };
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    const sizes = [];
    for (let i = 0; i < n; i++) { step(P.dt); sizes.push(cells.length); }
    return { cloneSizes: sizes, finalStems: cells.length, differentiated, extinct: cells.length === 0 };
  }

  return { P, step, run, get stems() { return cells.length; } };
}

export default { DIVISION, mulberry32, gammaSample, createCellDivision };
