/* Human Atlas — multiscale gene regulatory network engine (educational only).

   Three timescales:
     fast         promoter switching (OFF <-> ON) and transcriptional bursting — exact
                  Gillespie SSA (direct method) plus a deterministic Hill ODE mode
     intermediate mRNA / protein turnover — toggle switch, repressilator, C1-FFL
     slow         16x16 lattice of cells with Delta–Notch lateral inhibition
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const hill = (X, K, n) => (Math.pow(X, n) / (Math.pow(K, n) + Math.pow(X, n)));

/* ---------------- 1. Gillespie SSA for a two-state promoter -------------- */
/* state: promoter 0 (OFF) / 1 (ON), mRNA count, protein count */
export function createPromoterSSA(opts = {}) {
  const kOn = opts.kOn ?? 0.02, kOff = opts.kOff ?? 0.05;
  const kTx = opts.kTx ?? 5.0, kDegM = opts.kDegM ?? 0.1, kTl = opts.kTl ?? 0.5, kDegP = opts.kDegP ?? 0.01;
  let seed = (opts.seed ?? 12345) >>> 0;
  const rng = mulberry32(seed);
  const st = { promoter: 0, mRNA: 0, protein: 0, t: 0 };
  const hist = { t: [], mRNA: [], protein: [] };

  function step() {
    const a = [];
    if (st.promoter === 0) a.push({ r: kOn, f: () => { st.promoter = 1; } });
    else a.push({ r: kOff, f: () => { st.promoter = 0; } });
    if (st.promoter === 1) a.push({ r: kTx, f: () => { st.mRNA += 1; } });
    a.push({ r: kDegM * st.mRNA, f: () => { st.mRNA = Math.max(0, st.mRNA - 1); } });
    a.push({ r: kTl * st.mRNA, f: () => { st.protein += 1; } });
    a.push({ r: kDegP * st.protein, f: () => { st.protein = Math.max(0, st.protein - 1); } });
    const a0 = a.reduce((s, x) => s + x.r, 0);
    if (a0 <= 0) { st.t += 0.01; return st; }
    const r1 = rng(), r2 = rng();
    const dt = -Math.log(Math.max(r1, 1e-12)) / a0;
    let acc = 0, pick = a[a.length - 1];
    for (const x of a) { acc += x.r; if (r2 * a0 <= acc) { pick = x; break; } }
    pick.f();
    st.t += dt;
    hist.t.push(st.t); hist.mRNA.push(st.mRNA); hist.protein.push(st.protein);
    return st;
  }

  function fano() {
    if (hist.mRNA.length < 10) return 0;
    const n = hist.mRNA.length;
    const mean = hist.mRNA.reduce((a, b) => a + b, 0) / n;
    const va = hist.mRNA.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
    return mean > 0 ? va / mean : 0;
  }

  return { st, step, hist, fano };
}

/* ---------------- 2. intermediate-scale motifs --------------------------- */

/* Gardner–Collins genetic toggle switch: mutual repression of u and v */
export function toggleStep(u, v, dt, p = {}) {
  const a1 = p.a1 ?? 10, a2 = p.a2 ?? 10, K = p.K ?? 1, n = p.n ?? 2;
  const du = a1 / (1 + Math.pow(v / K, n)) - u;
  const dv = a2 / (1 + Math.pow(u / K, n)) - v;
  return [Math.max(1e-12, u + dt * du), Math.max(1e-12, v + dt * dv)];
}

export function toggleRun(u0, v0, steps = 20000, dt = 0.01, p = {}) {
  let u = u0, v = v0;
  for (let k = 0; k < steps; k++) [u, v] = toggleStep(u, v, dt, p);
  return { u, v };
}

/* Elowitz–Leibler repressilator: 3-gene cyclic inhibition */
export function repressilatorStep(s, dt, p = {}) {
  const alpha = p.alpha ?? 5, alpha0 = p.alpha0 ?? 0.1, K = p.K ?? 1, n = p.n ?? 2, beta = p.beta ?? 1;
  const [m1, m2, m3, p1, p2, p3] = s;
  const dm1 = -m1 + alpha / (1 + Math.pow(p3 / K, n)) + alpha0;
  const dm2 = -m2 + alpha / (1 + Math.pow(p1 / K, n)) + alpha0;
  const dm3 = -m3 + alpha / (1 + Math.pow(p2 / K, n)) + alpha0;
  const dp1 = beta * (m1 - p1), dp2 = beta * (m2 - p2), dp3 = beta * (m3 - p3);
  return [m1 + dt * dm1, m2 + dt * dm2, m3 + dt * dm3, p1 + dt * dp1, p2 + dt * dp2, p3 + dt * dp3].map((x) => Math.max(1e-12, x));
}

export function repressilatorRun(steps = 20000, dt = 0.01, p = {}) {
  let s = [1, 0.5, 0.2, 1, 0.5, 0.2];
  const P = [];
  for (let k = 0; k < steps; k++) { s = repressilatorStep(s, dt, p); P.push(s[3]); }
  return { state: s, protein: P };
}

/* Type-1 coherent feed-forward loop (C1-FFL, AND gate):
   X activates Y and Z; Y and Z together activate the output W. */
export function cfflStep(x, y, z, w, dt, p = {}) {
  const K = p.K ?? 1, n = p.n ?? 2;
  const dy = p.ay * hill(x, K, n) - y;
  const dz = p.az * hill(x, K, n) - z;
  const dw = p.aw * hill(x, K, n) * hill(z, K, n) - w;
  return [Math.max(1e-12, y + dt * dy), Math.max(1e-12, z + dt * dz), Math.max(1e-12, w + dt * dw)];
}

export function cfflPulse(pulseMs, totalMs, dt = 0.01, p = {}) {
  const P = Object.assign({ ay: 1, az: 0.5, aw: 1, K: 1, n: 2 }, p);
  let y = 0, z = 0, w = 0, wMax = 0;
  const steps = Math.round(totalMs / dt);
  for (let k = 0; k < steps; k++) {
    const x = k * dt < pulseMs ? 1 : 0;
    [y, z, w] = cfflStep(x, y, z, w, dt, P);
    if (w > wMax) wMax = w;
  }
  return { w, wMax, y, z };
}

/* ---------------- 3. Delta–Notch lattice (16x16) ------------------------- */
export function createDeltaNotch(N = 16, opts = {}) {
  let seed = (opts.seed ?? 7) >>> 0;
  const rng = mulberry32(seed);
  const D = new Float32Array(N * N), Nc = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) { D[i] = 0.5 + 0.5 * rng(); Nc[i] = 0.5 + 0.5 * rng(); }
  const k = opts.k ?? 0.5, h = opts.h ?? 2, kD = opts.kD ?? 1.0, kDeg = opts.kDeg ?? 0.5;

  function step(dt = 0.01) {
    const D2 = new Float32Array(N * N), N2 = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const idx = j * N + i;
      let nb = 0, cnt = 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di, jj = j + dj;
        if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
        nb += D[jj * N + ii]; cnt++;
      }
      const meanN = cnt ? nb / cnt : 0;
      const dD = kD * hill(Nc[idx], 1, h) - kDeg * D[idx];
      const dN = k * hill(meanN, 0.5, h) - kDeg * Nc[idx];
      D2[idx] = Math.max(1e-12, D[idx] + dt * dD);
      N2[idx] = Math.max(1e-12, Nc[idx] + dt * dN);
    }
    D.set(D2); Nc.set(N2);
    return { D, N: Nc };
  }

  function fateMap() { /* high Notch = differentiated */
    const out = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) out[i] = Nc[i] > 0.5 ? 1 : 0;
    return out;
  }

  return { N, D, Nc, step, fateMap };
}

export default { mulberry32, hill, createPromoterSSA, toggleStep, toggleRun, repressilatorStep,
  repressilatorRun, cfflStep, cfflPulse, createDeltaNotch };
