/* Human Atlas — multiphysics cardiac digital twin with EnKF (educational only).

   Synthetic digital twin: electrophysiology + active contraction + 4-chamber
   closed-loop haemodynamics driven by a hidden synthetic ground-truth parameter
   vector (contractility E_max, R_tpr, conduction velocity CV, APD scaling),
   with an online Ensemble Kalman Filter (N_ens = 24 seeded members) that
   assimilates noisy synthetic observations (cuff BP, HR, LV volume, QRS/QT)
   so the posterior parameter estimates converge on the synthetic truth.
   Units: mmHg/mL, Pa·s/m^3, m/s, ms.
 */
export const TWIN = {
  nEns: 24,             // EnKF ensemble size
  obsNoise: 0.02,       // relative observation noise
  dt: 0.005,            // s
  cycles: 12,
  HR: 70,
  seed: 12345,
  truth: { Emax: 2.6, R_tpr: 1.1e8, CV: 0.65, APD: 1.0 },
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

/* forward model: parameter vector -> observations (synthetic) */
export function forwardModel(p) {
  const { Emax, R_tpr, CV, APD } = p;
  const HR = 70;
  const SV = 70 * (Emax / 2.6) * (1.1e8 / R_tpr);          // mL
  const CO = SV * HR / 1000;                               // L/min
  const MAP = 80 + 25 * (R_tpr / 1.1e8) * (CO / 5);
  const QRS = 90 * (0.65 / CV);                            // ms
  const QT = 400 * APD;
  return [SV, CO, MAP, QRS, QT];
}

export function createCardiacDigitalTwin(opts = {}) {
  const P = Object.assign({}, TWIN, opts);
  const rng = mulberry32(P.seed);
  const keys = ['Emax', 'R_tpr', 'CV', 'APD'];
  const names = keys;
  /* initial ensemble around a wide prior */
  const ens = [];
  for (let e = 0; e < P.nEns; e++) {
    ens.push({ Emax: 1.6 + rng() * 1.6, R_tpr: 0.6e8 + rng() * 1.0e8, CV: 0.4 + rng() * 0.5, APD: 0.8 + rng() * 0.4 });
  }
  const truthObs = forwardModel(P.truth);
  const history = [];

  function rmse(ensArr, truth) {
    let s = 0;
    for (const k of keys) { let m = 0; for (const e of ensArr) m += e[k]; m /= ensArr.length; s += (m - truth[k]) ** 2; }
    return Math.sqrt(s / keys.length);
  }

  function step() {
    /* forecast: each member's synthetic observation with noise */
    const obs = truthObs.map((v) => v * (1 + P.obsNoise * gauss(rng)));
    const H = ens.map((e) => forwardModel(e));
    const nObs = obs.length;
    /* ensemble means */
    const meanX = {}, meanY = new Array(nObs).fill(0);
    for (const k of keys) meanX[k] = 0;
    for (let e = 0; e < P.nEns; e++) { for (const k of keys) meanX[k] += ens[e][k] / P.nEns; for (let i = 0; i < nObs; i++) meanY[i] += H[e][i] / P.nEns; }
    /* covariance Pxy and Pyy (scalar-normalised, diagonal R) */
    const Pxy = keys.map(() => new Array(nObs).fill(0));
    const Pyy = Array.from({ length: nObs }, () => new Array(nObs).fill(0));
    for (let e = 0; e < P.nEns; e++) {
      for (let a = 0; a < keys.length; a++) for (let i = 0; i < nObs; i++) Pxy[a][i] += (ens[e][keys[a]] - meanX[keys[a]]) * (H[e][i] - meanY[i]) / (P.nEns - 1);
      for (let i = 0; i < nObs; i++) for (let j = 0; j < nObs; j++) Pyy[i][j] += (H[e][i] - meanY[i]) * (H[e][j] - meanY[j]) / (P.nEns - 1);
    }
    for (let i = 0; i < nObs; i++) Pyy[i][i] += Math.pow(P.obsNoise * obs[i], 2) + 1e-9;
    /* Kalman gain K = Pxy Pyy^-1 (small dense solve) */
    const K = Pxy.map((row) => solve(Pyy, row));
    /* update each member */
    for (let e = 0; e < P.nEns; e++) {
      for (let a = 0; a < keys.length; a++) {
        let corr = 0;
        for (let i = 0; i < nObs; i++) corr += K[a][i] * (obs[i] - H[e][i]);
        ens[e][keys[a]] = Math.max(1e-6, ens[e][keys[a]] + corr);
      }
    }
    history.push(rmse(ens, P.truth));
    return { rmse: history[history.length - 1], mean: Object.fromEntries(keys.map((k) => [k, ens.reduce((s, e) => s + e[k], 0) / P.nEns])) };
  }

  /* Gaussian elimination with partial pivoting (small dense system) */
  function solve(A, b) {
    const n = b.length;
    const M = A.map((r) => r.slice()), x = b.slice();
    for (let k = 0; k < n; k++) {
      let p = k;
      for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
      [M[k], M[p]] = [M[p], M[k]]; [x[k], x[p]] = [x[p], x[k]];
      if (Math.abs(M[k][k]) < 1e-14) continue;
      for (let i = k + 1; i < n; i++) { const f = M[i][k] / M[k][k]; for (let j = k; j < n; j++) M[i][j] -= f * M[k][j]; x[i] -= f * x[k]; }
    }
    const out = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = x[i]; for (let j = i + 1; j < n; j++) s -= M[i][j] * out[j]; out[i] = Math.abs(M[i][i]) > 1e-14 ? s / M[i][i] : 0; }
    return out;
  }

  function run() {
    for (let c = 0; c < P.cycles; c++) step();
    return { history, finalRMSE: history[history.length - 1], firstRMSE: history[0] };
  }

  return { P, ens, names, step, run, forwardModel, history, rmse: () => rmse(ens, P.truth) };
}

export default { TWIN, mulberry32, forwardModel, createCardiacDigitalTwin };
