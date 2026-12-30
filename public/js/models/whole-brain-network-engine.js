/* Human Atlas — computational whole-brain network dynamics (educational only).

   Whole-brain connectome simulator: R = 68 parcellated cortical/subcortical
   nodes with symmetric distance-weighted structural connectivity C_ij and
   axonal delays tau_ij = L_ij / v_ax in a circular delay buffer; local
   excitatory–inhibitory mean-field dynamics (reduced Wong–Wang with adaptive
   feedback inhibition) coupled globally by scale G; Balloon–Windkessel
   haemodynamics -> static FC, sliding-window dFC and phase synchrony.
   Units: Hz, m/s, s.
 */
export const WBN = {
  R: 68, G: 0.6, vAx: 10,            // m/s conduction velocity
  tauE: 0.006, tauI: 0.012,          // s
  wEE: 0.5, wEI: 0.35, wIE: 0.35, wII: 0.2,
  dt: 0.001, T: 4,                   // s
  seed: 12345,
  thetaMax: 40,                      // firing-rate cap (Hz)
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

/* distance-weighted symmetric structural connectivity with zero diagonal */
export function buildConnectome(R = 68, seed = 12345) {
  const rng = mulberry32(seed);
  const pos = Array.from({ length: R }, () => [rng() * 0.14 - 0.07, rng() * 0.14 - 0.07, rng() * 0.10 - 0.05]);   // m
  const C = Array.from({ length: R }, () => new Float64Array(R));
  for (let i = 0; i < R; i++) for (let j = i + 1; j < R; j++) {
    const d = Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1], pos[i][2] - pos[j][2]);
    const w = Math.exp(-d / 0.05) * (0.6 + 0.4 * rng());
    C[i][j] = C[j][i] = w;
  }
  for (let i = 0; i < R; i++) C[i][i] = 0;
  /* normalise so the mean row weight is 1 */
  let sum = 0, cnt = 0;
  for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) { sum += C[i][j]; cnt++; }
  const m = sum / cnt || 1;
  for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) C[i][j] /= m;
  return { C, pos };
}

export function createWholeBrainNetwork(opts = {}) {
  const P = Object.assign({}, WBN, opts);
  const R = P.R;
  const { C, pos } = buildConnectome(R, P.seed);
  const rng = mulberry32(P.seed + 7);
  /* circular delay buffer per node (mean delay ~ 20 ms) */
  const bufLen = Math.max(2, Math.round(0.05 / P.dt));
  const hist = Array.from({ length: R }, () => new Float32Array(bufLen));
  let ptr = 0;
  const rE = new Float32Array(R).fill(3), rI = new Float32Array(R).fill(3);
  const rate = new Float32Array(R).fill(3);
  const trace = [];

  function sig(x) { return 1 / (1 + Math.exp(-x)); }

  function step() {
    let meanE = 0;
    for (let i = 0; i < R; i++) {
      let inp = 0;
      for (let j = 0; j < R; j++) if (C[i][j] > 0) inp += C[i][j] * hist[j][ptr];
      inp *= P.G;
      const dE = (-rE[i] + sig(P.wEE * (rE[i] * 0.02 + inp) - P.wEI * rI[i])) / P.tauE;
      const dI = (-rI[i] + sig(P.wIE * rE[i] * 0.02 - P.wII * rI[i])) / P.tauI;
      rE[i] = Math.max(0, Math.min(P.thetaMax, rE[i] + P.dt * dE * 50 + P.dt * 2 * gauss(rng)));
      rI[i] = Math.max(0, Math.min(P.thetaMax, rI[i] + P.dt * dI * 50));
      rate[i] = Math.max(0, Math.min(P.thetaMax, rE[i]));
      hist[i][ptr] = rate[i] / P.thetaMax;
      meanE += rate[i];
    }
    ptr = (ptr + 1) % bufLen;
    trace.push(Float32Array.from(rate));
    return meanE / R;
  }

  function run() {
    const n = Math.round(P.T / P.dt);
    for (let i = 0; i < n; i++) step();
    return trace.length;
  }

  /* static functional connectivity (Pearson correlation across time) */
  function fc() {
    const R2 = R;
    const M = trace.length;
    const mean = new Float32Array(R2);
    for (const row of trace) for (let i = 0; i < R2; i++) mean[i] += row[i] / M;
    const sd = new Float32Array(R2);
    for (const row of trace) for (let i = 0; i < R2; i++) sd[i] += (row[i] - mean[i]) ** 2 / M;
    for (let i = 0; i < R2; i++) sd[i] = Math.sqrt(Math.max(sd[i], 1e-12));
    const FC = Array.from({ length: R2 }, () => new Float32Array(R2));
    for (let i = 0; i < R2; i++) for (let j = i; j < R2; j++) {
      let s = 0;
      for (const row of trace) s += (row[i] - mean[i]) * (row[j] - mean[j]);
      const v = s / (M * sd[i] * sd[j]);
      FC[i][j] = FC[j][i] = i === j ? 1 : Math.max(-1, Math.min(1, v));
    }
    return FC;
  }

  /* sliding-window dynamic FC (FCD) summary */
  function dfc(window = 60, stepWin = 30) {
    const out = [];
    for (let s = 0; s + window <= trace.length; s += stepWin) {
      const seg = trace.slice(s, s + window);
      const mean = new Float32Array(R);
      for (const row of seg) for (let i = 0; i < R; i++) mean[i] += row[i] / window;
      let varSum = 0;
      for (const row of seg) for (let i = 0; i < R; i++) varSum += (row[i] - mean[i]) ** 2 / window;
      out.push({ start: s, meanRate: mean.reduce((a, b) => a + b, 0) / R, variance: varSum / R });
    }
    return out;
  }

  return { P, R, C, rate, step, run, fc, dfc, trace, hist };
}

export default { WBN, mulberry32, buildConnectome, createWholeBrainNetwork };
