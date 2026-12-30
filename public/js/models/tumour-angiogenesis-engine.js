/* Human Atlas — multiscale tumour growth and angiogenesis (educational only).

   Anderson–Chaplain hybrid continuum–discrete framework on a 128 x 128 grid
   (dx = 31.25 um, 4 mm x 4 mm):
     • continuum PDE fields: nutrient n, tumour angiogenic factor c, fibronectin f
     • phenotypes: proliferating / hypoxic / necrotic from the local nutrient
     • discrete sprouting angiogenesis with an explicit VESSEL GRAPH
       (nodes, segments with radius, length, pressure and flow), spatial-hash
       anastomosis detection, and a Kirchhoff nodal conductance solve with
       Hagen–Poiseuille conductance  G_e = pi r_e^4 / (8 mu L_e)
     • oxygen is injected into the PDE grid ONLY from perfused segments (|Q_e| > 0)
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const TUMOUR = {
  N: 128, dx: 31.25e-6,          // m
  R_cells: 28,                   // initial tumour radius (cells)
  D_n: 1.0e-9, D_c: 2.0e-10,     // m^2/s
  n_hypox: 0.3, n_necr: 0.1,
  uptake: 0.6, taf_secretion: 0.4, taf_decay: 0.05,
  n_tips: 24, tip_speed: 1.0,    // cells per growth event
  branchProb: 0.08,
  growEvery: 4,                  // tip growth events every N steps
  maxNodes: 420,
  mu_blood: 3.5e-3,              // Pa·s
  r_cap: 4e-6,                   // m capillary radius
  P_in: 4000, P_out: 2000,       // Pa arteriolar / venular pressures
  anastDist: 1.5,                // x dx anastomosis detection radius
  dt: 0.02,
  seed: 12345,
};

/* ------------- Kirchhoff nodal conductance solve (Jacobi-PCG) -------------- */
/* Solves the symmetric positive-definite nodal conductance system G P = b with
   the fixed-pressure inlet/outlet Dirichlet nodes eliminated to the RHS, using
   Jacobi-preconditioned Conjugate Gradient (tol = 1e-10).  Returns nodal
   pressures, segment flows Q_e = G_e (P_a - P_b) and the Kirchhoff residual
   max |sum_e Q_e| over the interior nodes. */
export function solveKirchhoff(nNodes, segs, inlet, outlet, P_in, P_out, tol = 1e-10, maxIter = 20000) {
  const adj = Array.from({ length: nNodes }, () => []);
  const diag = new Float64Array(nNodes);
  for (let e = 0; e < segs.length; e++) {
    const s = segs[e];
    adj[s.a].push([s.b, s.G]);
    adj[s.b].push([s.a, s.G]);
    diag[s.a] += s.G; diag[s.b] += s.G;
  }
  const fixed = new Uint8Array(nNodes);
  const Pf = new Float64Array(nNodes);
  fixed[inlet] = 1; Pf[inlet] = P_in;
  fixed[outlet] = 1; Pf[outlet] = P_out;

  /* RHS after eliminating the Dirichlet nodes */
  const b = new Float64Array(nNodes);
  for (let i = 0; i < nNodes; i++) {
    if (fixed[i]) continue;
    for (const [j, G] of adj[i]) if (fixed[j]) b[i] += G * Pf[j];
  }

  const x = new Float64Array(nNodes);
  for (let i = 0; i < nNodes; i++) x[i] = fixed[i] ? Pf[i] : 0.5 * (P_in + P_out);

  const applyA = (v, out) => {
    for (let i = 0; i < nNodes; i++) {
      if (fixed[i]) { out[i] = 0; continue; }
      let s = diag[i] * v[i];
      /* the Dirichlet nodes were already moved to the RHS, so exclude them here */
      for (const [j, G] of adj[i]) if (!fixed[j]) s -= G * v[j];
      out[i] = s;
    }
  };

  const r = new Float64Array(nNodes), z = new Float64Array(nNodes);
  const p = new Float64Array(nNodes), Ap = new Float64Array(nNodes);
  applyA(x, Ap);
  for (let i = 0; i < nNodes; i++) r[i] = fixed[i] ? 0 : b[i] - Ap[i];
  for (let i = 0; i < nNodes; i++) z[i] = fixed[i] || diag[i] <= 0 ? 0 : r[i] / diag[i];
  for (let i = 0; i < nNodes; i++) p[i] = z[i];
  let rz = 0;
  for (let i = 0; i < nNodes; i++) rz += r[i] * z[i];
  /* convergence is relative to the initial residual (conductances are ~1e-16) */
  let r0norm = 0;
  for (let i = 0; i < nNodes; i++) r0norm = Math.max(r0norm, Math.abs(r[i]));
  if (r0norm <= 0) r0norm = 1;

  let iterations = 0;
  for (let it = 0; it < maxIter; it++) {
    iterations++;
    applyA(p, Ap);
    let pAp = 0;
    for (let i = 0; i < nNodes; i++) pAp += p[i] * Ap[i];
    if (pAp <= 0) break;
    const alpha = rz / pAp;
    let rnorm = 0;
    for (let i = 0; i < nNodes; i++) { x[i] += alpha * p[i]; r[i] -= alpha * Ap[i]; }
    for (let i = 0; i < nNodes; i++) if (fixed[i]) r[i] = 0;
    for (let i = 0; i < nNodes; i++) rnorm = Math.max(rnorm, Math.abs(r[i]));
    if (rnorm < tol * r0norm) break;
    let rzNew = 0;
    for (let i = 0; i < nNodes; i++) {
      z[i] = fixed[i] || diag[i] <= 0 ? 0 : r[i] / diag[i];
      rzNew += r[i] * z[i];
    }
    const beta = rzNew / rz;
    for (let i = 0; i < nNodes; i++) p[i] = z[i] + beta * p[i];
    rz = rzNew;
  }

  const P = new Float32Array(nNodes);
  for (let i = 0; i < nNodes; i++) P[i] = x[i];
  const Q = new Float32Array(segs.length);
  for (let e = 0; e < segs.length; e++) Q[e] = segs[e].G * (P[segs[e].a] - P[segs[e].b]);
  let res = 0;
  for (let i = 0; i < nNodes; i++) {
    if (i === inlet || i === outlet) continue;
    let s = 0;
    for (let e = 0; e < segs.length; e++) {
      if (segs[e].a === i) s += Q[e];
      else if (segs[e].b === i) s -= Q[e];
    }
    if (Math.abs(s) > res) res = Math.abs(s);
  }
  return { P, Q, residual: res, iterations };
}

export function createTumour(opts = {}) {
  const P = Object.assign({}, TUMOUR, opts);
  const N = P.N, dx = P.dx;
  const n = new Float32Array(N * N).fill(1.0);
  const c = new Float32Array(N * N);
  const f = new Float32Array(N * N).fill(0.5);
  const tumour = new Uint8Array(N * N);
  const rng = mulberry32(opts.seed ?? P.seed);
  const dt = opts.dt ?? P.dt;

  const cx = (N - 1) / 2, cy = (N - 1) / 2;
  const R0 = opts.R ?? P.R_cells;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (Math.hypot(i - cx, j - cy) <= R0) tumour[j * N + i] = 1;
  }

  /* ---------------- explicit vessel graph ---------------- */
  const nodes = [];       // {x, y} in cell units
  const segs = [];        // {a, b, r, L, G}
  const addNode = (x, y) => { nodes.push({ x, y }); return nodes.length - 1; };
  const addSeg = (a, b, r = P.r_cap) => {
    const L = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y) * dx;
    const G = Math.PI * Math.pow(r, 4) / (8 * P.mu_blood * Math.max(L, dx));
    segs.push({ a, b, r, L, G });
    return segs.length - 1;
  };

  /* parent microvessels: a chain along the top and bottom margins */
  const inletNode = addNode(2, N - 3);
  let prev = inletNode;
  for (let x = 6; x <= N - 6; x += 8) { const id = addNode(x, N - 3); addSeg(prev, id); prev = id; }
  const outletNode = prev;
  let prev2 = addNode(2, 2);
  for (let x = 6; x <= N - 6; x += 8) { const id = addNode(x, 2); addSeg(prev2, id); prev2 = id; }
  /* link the two parent vessels at the ends */
  addSeg(inletNode, 0 + nodes.findIndex((nd, i) => i > 0 && nd.y === 2));

  /* active tip endothelial cells, each attached to its last node */
  const tips = [];
  for (let k = 0; k < P.n_tips; k++) {
    const parentIdx = Math.min(nodes.length - 1, 1 + (k % Math.max(1, nodes.length - 1)));
    tips.push({ node: parentIdx, x: nodes[parentIdx].x, y: nodes[parentIdx].y, active: true, loops: 0 });
  }
  let loopClosures = 0;
  let lastFlow = null;
  let perfusedSegments = 0;

  const lap = (arr, i, j) => {
    const at = (ii, jj) => arr[Math.min(N - 1, Math.max(0, jj)) * N + Math.min(N - 1, Math.max(0, ii))];
    return (at(i + 1, j) + at(i - 1, j) + at(i, j + 1) + at(i, j - 1) - 4 * arr[j * N + i]) / (dx * dx);
  };

  /* spatial hash for anastomosis detection */
  function hashKey(i, j) { return Math.floor(i) * 4096 + Math.floor(j); }

  function growTips() {
    const hash = new Map();
    for (let i = 0; i < nodes.length; i++) {
      const key = hashKey(nodes[i].x, nodes[i].y);
      if (!hash.has(key)) hash.set(key, []);
      hash.get(key).push(i);
    }
    for (const tip of tips) {
      if (!tip.active) continue;
      const i = Math.max(2, Math.min(N - 3, Math.round(tip.x)));
      const j = Math.max(2, Math.min(N - 3, Math.round(tip.y)));
      const gx = (c[j * N + i + 1] - c[j * N + i - 1]) / (2 * dx);
      const gy = (c[(j + 1) * N + i] - c[(j - 1) * N + i]) / (2 * dx);
      const fx = (f[j * N + i + 1] - f[j * N + i - 1]) / (2 * dx);
      const fy = (f[(j + 1) * N + i] - f[(j - 1) * N + i]) / (2 * dx);
      const mag = Math.hypot(gx, gy) + 1e-18;
      const fmag = Math.hypot(fx, fy) + 1e-18;
      tip.x += P.tip_speed * (gx / mag) + 0.2 * (fx / fmag) + (rng() - 0.5) * 0.4;
      tip.y += P.tip_speed * (gy / mag) + 0.2 * (fy / fmag) + (rng() - 0.5) * 0.4;
      tip.x = Math.max(1, Math.min(N - 2, tip.x));
      tip.y = Math.max(1, Math.min(N - 2, tip.y));
      if (nodes.length >= P.maxNodes) { tip.active = false; continue; }

      /* anastomosis: within anastDist * dx of another node (not its own parent) */
      let hit = -1;
      const ci = Math.round(tip.x), cj = Math.round(tip.y);
      for (let di = -2; di <= 2 && hit < 0; di++) for (let dj = -2; dj <= 2 && hit < 0; dj++) {
        const list = hash.get(hashKey(ci + di, cj + dj));
        if (!list) continue;
        for (const id of list) {
          if (id === tip.node) continue;
          const d = Math.hypot(nodes[id].x - tip.x, nodes[id].y - tip.y);
          if (d <= P.anastDist) { hit = id; break; }
        }
      }
      const newNode = addNode(tip.x, tip.y);
      addSeg(tip.node, newNode);
      if (hit >= 0) {
        addSeg(newNode, hit);              // loop-closing segment -> perfused
        loopClosures++;
        tip.loops++;
        tip.active = false;
        continue;
      }
      tip.node = newNode;
      if (rng() < P.branchProb && tips.length < 80) {
        tips.push({ node: newNode, x: tip.x, y: tip.y, active: true, loops: 0 });
      }
    }
  }

  function solveFlow() {
    const res = solveKirchhoff(nodes.length, segs, inletNode, outletNode, P.P_in, P.P_out, 1e-8);
    lastFlow = res;
    perfusedSegments = 0;
    for (let e = 0; e < segs.length; e++) if (Math.abs(res.Q[e]) > 1e-18) perfusedSegments++;
    return res;
  }

  /* oxygen delivery from perfused segments only */
  function injectOxygen() {
    if (!lastFlow) return 0;
    let injected = 0;
    for (let e = 0; e < segs.length; e++) {
      if (Math.abs(lastFlow.Q[e]) <= 1e-18) continue;      // dead-end, unperfused sprout
      const s = segs[e];
      const x0 = nodes[s.a].x, y0 = nodes[s.a].y, x1 = nodes[s.b].x, y1 = nodes[s.b].y;
      const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k <= steps; k++) {
        const xx = Math.round(x0 + (x1 - x0) * k / steps), yy = Math.round(y0 + (y1 - y0) * k / steps);
        if (xx < 1 || yy < 1 || xx >= N - 1 || yy >= N - 1) continue;
        const idx = yy * N + xx;
        n[idx] = Math.min(1, n[idx] + 0.02);
        injected++;
      }
    }
    return injected;
  }

  let stepCount = 0;
  function step() {
    /* continuum PDE update */
    const nNew = new Float32Array(N * N), cNew = new Float32Array(N * N), fNew = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i;
      const isTum = tumour[k] === 1;
      const hypox = isTum && n[k] < P.n_hypox;
      const dn = P.D_n * lap(n, i, j) - (isTum ? P.uptake * n[k] : 0) + (isTum ? 0 : 0.2 * (1 - n[k]));
      const dc = P.D_c * lap(c, i, j) + (hypox ? P.taf_secretion : 0) - P.taf_decay * c[k];
      const df = -0.02 * (isTum ? 1 : 0) * f[k];
      nNew[k] = Math.max(0, Math.min(1, n[k] + dt * dn));
      cNew[k] = Math.max(0, c[k] + dt * dc);
      fNew[k] = Math.max(0, Math.min(1, f[k] + dt * df));
    }
    n.set(nNew); c.set(cNew); f.set(fNew);

    stepCount++;
    if (stepCount % P.growEvery === 0) {
      growTips();
      solveFlow();
      injectOxygen();
    }
    return dt;
  }

  function phenotypes() {
    let prolif = 0, hypox = 0, necr = 0, total = 0;
    for (let k = 0; k < N * N; k++) {
      if (!tumour[k]) continue;
      total++;
      if (n[k] < P.n_necr) necr++;
      else if (n[k] < P.n_hypox) hypox++;
      else prolif++;
    }
    return { proliferating: prolif, hypoxic: hypox, necrotic: necr, total,
      necroticFraction: total ? necr / total : 0, hypoxicFraction: total ? hypox / total : 0 };
  }

  function meanTAF() {
    let s = 0, cnt = 0;
    for (let k = 0; k < N * N; k++) if (tumour[k]) { s += c[k]; cnt++; }
    return cnt ? s / cnt : 0;
  }

  function tipDistance() {
    let s = 0, cnt = 0;
    for (const t of tips) { s += Math.hypot(t.x - cx, t.y - cy); cnt++; }
    return cnt ? s / cnt : 0;
  }

  return { N, dx: dx, n, c, f, tumour, tips, nodes, segs, step, phenotypes, meanTAF, tipDistance,
    solveFlow, loopClosures: () => loopClosures, perfusedSegments: () => perfusedSegments,
    flow: () => lastFlow, cx, cy, P, dt };
}

export default { TUMOUR, mulberry32, createTumour, solveKirchhoff };
