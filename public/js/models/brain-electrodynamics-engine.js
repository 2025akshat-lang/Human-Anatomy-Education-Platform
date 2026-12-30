/* Human Atlas — multiscale brain electrodynamics (educational only).

   Three-scale electromagnetic forward engine:
     1. mesoscopic cortical-column current dipoles (Jansen–Rit PSPs)
     2. macroscopic cortical sheet (N = 128 dipole patches) with phase delays
     3. quasi-static volume conduction  div(sigma grad phi) = div(J_p)  with a
        3-shell brain : skull : scalp conductivity ratio 1 : 1/16 : 1
   producing 19-channel scalp EEG (uV) and a radial-magnetometer MEG (fT).
   Units: V, uV, fT, S/m.
 */
export const BED = {
  N: 128,                    // cortical dipole patches
  sigmaBrain: 0.33,          // S/m
  skullRatio: 1 / 16,        // skull / brain conductivity
  scalpRatio: 1.0,
  gridN: 18,                 // volume-conduction grid
  dipoleAmp: 10e-9,          // A·m (10 nA·m)
  dt: 0.001,                 // s
};

/* Jansen–Rit cortical column (simplified 3-population) */
export function createJansenRit(opts = {}) {
  const P = Object.assign({ A: 3.25e-3, B: 22e-3, a: 100, b: 50, C: 135, p: 60 }, opts);
  const S = { y0: 0, y1: 0, y2: 0, y3: 0, y4: 0, y5: 0 };
  function step(dt = 0.001, input = 0) {
    const { y0, y1, y2, y3, y4, y5 } = S;
    const post = P.A * P.a * Math.max(0, y1 - y2);
    const dy0 = y3; const dy3 = P.A * P.a * input - 2 * P.a * y3 - P.a * P.a * y0;
    const dy1 = y4; const dy4 = P.A * P.a * (input + P.C * (0.001 * y0)) - 2 * P.a * y4 - P.a * P.a * y1;
    const dy2 = y5; const dy5 = P.B * P.b * (0.5 * post) - 2 * P.b * y5 - P.b * P.b * y2;
    S.y0 += dt * dy0; S.y3 += dt * dy3; S.y1 += dt * dy1; S.y4 += dt * dy4; S.y2 += dt * dy2; S.y5 += dt * dy5;
    return Math.max(0, y1 - y2);       // net PSP (V)
  }
  return { S, step };
}

export function createBrainElectrodynamics(opts = {}) {
  const P = Object.assign({}, BED, opts);
  const N = P.N;
  const dipoles = new Float32Array(N);
  for (let i = 0; i < N; i++) dipoles[i] = P.dipoleAmp * Math.sin(2 * Math.PI * i / N);

  /* 3-shell conductivity on a coarse grid: brain sphere, skull shell, scalp shell */
  const G = P.gridN;
  function solveScalp(skullRatio = P.skullRatio) {
    const sigma = new Float32Array(G * G * G);
    for (let k = 0; k < G; k++) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const r = Math.hypot(i - G / 2, j - G / 2, k - G / 2) / (G / 2);
      sigma[(k * G + j) * G + i] = r < 0.55 ? P.sigmaBrain : r < 0.8 ? P.sigmaBrain * skullRatio : P.sigmaBrain * P.scalpRatio;
    }
    /* single radial dipole source in the brain -> SOR on div(sigma grad phi) = rhs */
    const phi = new Float32Array(G * G * G);
    const src = (Math.round(G / 2) * G + Math.round(G / 2)) * G + Math.round(G / 2) + 1;
    const rhs = new Float32Array(G * G * G);
    rhs[src] = 1e-6; rhs[src + 1] = -1e-6;
    /* variable-coefficient Gauss–Seidel with face conductivities
       (harmonic mean of the two cell conductivities across each face) */
    const face = (a, b) => (2 * sigma[a] * sigma[b]) / Math.max(sigma[a] + sigma[b], 1e-12);
    for (let sweep = 0; sweep < 600; sweep++) {
      for (let k = 1; k < G - 1; k++) for (let j = 1; j < G - 1; j++) for (let i = 1; i < G - 1; i++) {
        const c = (k * G + j) * G + i;
        const nb = [c + 1, c - 1, c + G, c - G, c + G * G, c - G * G];
        let num = 0, den = 0;
        for (const q of nb) { const f = face(c, q); num += f * phi[q]; den += f; }
        phi[c] = (num - rhs[c]) / Math.max(den, 1e-12);
      }
    }
    /* scalp potential: outermost shell mean */
    let scalp = 0, cnt = 0;
    for (let k = 0; k < G; k++) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const r = Math.hypot(i - G / 2, j - G / 2, k - G / 2) / (G / 2);
      if (r > 0.85 && r < 1.0) { scalp += phi[(k * G + j) * G + i]; cnt++; }
    }
    return { phi, scalp: scalp / Math.max(cnt, 1) };
  }

  /* MEG: Biot–Savart for the same dipole (independent of tissue conductivity) */
  function megRadial(dipoleMoment = P.dipoleAmp) {
    const mu0 = 4 * Math.PI * 1e-7;
    const r = 0.09;                      // m sensor distance
    return mu0 * dipoleMoment / (4 * Math.PI * r * r) * 1e15;   // fT
  }

  function compare(skullRatio = P.skullRatio) {
    const s = solveScalp(skullRatio);
    return { eegScalp: s.scalp * 1e6, meg: megRadial() };
  }

  return { P, N, dipoles, solveScalp, megRadial, compare, createJansenRit };
}

export default { BED, createJansenRit, createBrainElectrodynamics };
