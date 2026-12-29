/* Human Atlas — brain connectome dynamic simulation (educational only).

   R parcellated regions (default 68, Desikan–Killiany-style symmetric matrix),
   reduced Wong–Wang / Deco mean-field node dynamics with delay lines from
   Euclidean fibre lengths, and a Balloon–Windkessel BOLD forward model per
   region. Static FC is the Pearson correlation of the BOLD time series.
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Build a symmetric 68x68 structural matrix with homotopic inter-hemispheric
   links and realistic Euclidean fibre lengths (mm). Deterministic. */
export function buildDefaultConnectome(R = 68) {
  const half = Math.floor(R / 2);
  const rng = mulberry32(4242);
  const C = new Float32Array(R * R), L = new Float32Array(R * R);
  for (let i = 0; i < R; i++) {
    for (let j = i + 1; j < R; j++) {
      let w = 0, len = 60 + 80 * rng();
      const homotopic = (j === i + half) || (i === j + half);
      if (homotopic) { w = 0.6 + 0.3 * rng(); len = 70 + 20 * rng(); }
      else if (rng() < 0.28) { w = 0.1 + 0.5 * rng(); len = 25 + 110 * rng(); }
      if (w > 0) { C[i * R + j] = C[j * R + i] = w; L[i * R + j] = L[j * R + i] = len; }
    }
  }
  /* normalise rows so mean degree is ~1 */
  let sum = 0, cnt = 0;
  for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) if (C[i * R + j] > 0) { sum += C[i * R + j]; cnt++; }
  const scale = cnt > 0 ? (R * 1.0) / sum : 1;
  for (let k = 0; k < R * R; k++) C[k] *= scale;
  return { R, C, L };
}

export function createConnectome(opts = {}) {
  const base = opts.connectome || buildDefaultConnectome(opts.R ?? 68);
  const R = base.R;
  const C = base.C, Lmm = base.L;
  const dt = opts.dt ?? 0.01;                    // s
  const vAx = opts.vAx ?? 6.0;                   // m/s
  const gamma = 0.641, tauS = 0.1, aWW = 270, bWW = 108, dWW = 0.154;
  const wLocal = opts.wLocal ?? 0.7;
  const I0 = opts.I0 ?? 0.32;
  const noiseSigma = opts.noiseSigma ?? 0.05;
  const TR = opts.TR ?? 0.72;
  const rng = mulberry32(opts.seed ?? 12345);

  const S = new Float32Array(R).fill(0.1);
  const S2 = new Float32Array(R);
  /* delay ring: max delay in steps */
  let maxDelay = 0;
  for (let k = 0; k < R * R; k++) if (Lmm[k] > 0) maxDelay = Math.max(maxDelay, Lmm[k] / 1000 / vAx);
  const ringSteps = Math.max(2, Math.ceil(maxDelay / dt) + 2);
  const ring = new Float32Array(ringSteps * R);
  let ringPos = 0;
  for (let i = 0; i < R; i++) ring[i] = 0.1;

  /* Balloon–Windkessel state per region */
  const BW = { s: new Float32Array(R), f: new Float32Array(R).fill(1), v: new Float32Array(R).fill(1), q: new Float32Array(R).fill(1) };
  const bold = []; const boldT = [];
  let t = 0, trAcc = 0;

  const H = (x) => { const z = aWW * x - bWW; if (Math.abs(z) < 1e-9) return 0; return z / (1 - Math.exp(-dWW * z)); };

  function step() {
    /* delayed input */
    for (let i = 0; i < R; i++) {
      let inp = 0;
      for (let j = 0; j < R; j++) {
        const w = C[i * R + j]; if (!w) continue;
        const steps = Math.max(1, Math.round((Lmm[i * R + j] / 1000 / vAx) / dt));
        const idx = ((ringPos - steps) % ringSteps + ringSteps) % ringSteps;
        inp += w * ring[idx * R + j];
      }
      const x = wLocal * S[i] + inp + I0 + noiseSigma * (rng() * 2 - 1);
      const h = Math.max(0, H(x));
      const dS = -S[i] / tauS + (1 - S[i]) * gamma * h;
      let next = S[i] + dt * dS;
      if (!Number.isFinite(next)) next = 0.1;
      S2[i] = Math.max(0, Math.min(1, next));
    }
    S.set(S2);
    for (let i = 0; i < R; i++) ring[ringPos * R + i] = S[i];
    ringPos = (ringPos + 1) % ringSteps;
    t += dt;

    /* Balloon–Windkessel (sample at TR) */
    trAcc += dt;
    if (trAcc >= TR) {
      trAcc -= TR;
      const kappa = 0.65, alpha = 0.32, tau = 1.0, rho = 0.34;
      for (let i = 0; i < R; i++) {
        const z = S[i];                    // neural activity drives inflow
        const f = 1 + z;
        BW.s[i] += TR * (z - kappa * BW.s[i] - 0.65 * (BW.f[i] - 1));
        BW.f[i] += TR * BW.s[i];
        BW.f[i] = Math.max(0.5, Math.min(3, BW.f[i]));
        const v = BW.v[i], q = BW.q[i];
        BW.v[i] += TR * (BW.f[i] - Math.pow(v, 1 / alpha)) / tau;
        BW.q[i] += TR * ((BW.f[i] / rho) * (1 - Math.pow(1 - rho, 1 / BW.f[i])) - q * Math.pow(v, 1 / alpha - 1)) / tau;
        if (!Number.isFinite(BW.v[i])) BW.v[i] = 1;
        if (!Number.isFinite(BW.q[i])) BW.q[i] = 1;
      }
      const row = new Float32Array(R);
      for (let i = 0; i < R; i++) {
        const v = Math.max(0.2, BW.v[i]), q = Math.max(0.01, BW.q[i]);
        row[i] = 100 * (1 - Math.pow(v, 0.3) * q / Math.max(1e-6, v)); // BOLD-like signal
      }
      bold.push(row); boldT.push(t);
    }
  }

  function fcMatrix() {
    const n = bold.length; if (n < 3) return null;
    const mean = new Float32Array(R), sd = new Float32Array(R);
    for (let i = 0; i < R; i++) {
      let m = 0; for (let k = 0; k < n; k++) m += bold[k][i]; m /= n;
      let v = 0; for (let k = 0; k < n; k++) v += (bold[k][i] - m) ** 2;
      mean[i] = m; sd[i] = Math.sqrt(v / n) || 1e-9;
    }
    const FC = new Float32Array(R * R);
    for (let i = 0; i < R; i++) for (let j = 0; j < R; j++) {
      let c = 0; for (let k = 0; k < n; k++) c += (bold[k][i] - mean[i]) * (bold[k][j] - mean[j]);
      c /= n * sd[i] * sd[j];
      FC[i * R + j] = (i === j) ? 1 : Math.max(-1, Math.min(1, c));
    }
    return FC;
  }

  return { R, C, L: Lmm, S, BW, bold, boldT, step, fcMatrix, t: () => t };
}

export default { buildDefaultConnectome, createConnectome };
