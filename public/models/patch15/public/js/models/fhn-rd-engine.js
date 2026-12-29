/* Human Atlas — FitzHugh–Nagumo reaction–diffusion engine (educational only).

   Dimensionless system on a 1D cable or 2D sheet:
     dv/dt = D_v * lap(v) + v - v^3/3 - w + I_ext(x,y,t)
     dw/dt = D_w * lap(w) + eps * (v + a - b*w)

   Spatial discretisation uses the 9-point isotropic Laplacian (Patra–Karttunen
   weights), so a spreading wavefront stays circular instead of diamond-shaped:
     lap(u) = (4*(uE+uW+uN+uS) + (uNE+uNW+uSE+uSW) - 20*u) / (6*dx*dx)

   Boundary: 'neumann' (zero-flux, ghost-cell mirror) or 'periodic' (toroidal).
   All arrays are Float32Array; no per-step allocation inside step().
 */

export const FHN_DEFAULTS = { a: 0.7, b: 0.8, eps: 0.08, D_v: 1.0, D_w: 0.0 };

/* Resting equilibrium: solve v - v^3/3 - (v + a)/b + I_ext = 0 by Newton–Raphson.
   Returns { v, w } (w = (v + a)/b). */
export function restingEquilibrium(p = {}, Iext = 0) {
  const P = Object.assign({}, FHN_DEFAULTS, p);
  const f = (v) => v - (v * v * v) / 3 - (v + P.a) / P.b + Iext;
  const df = (v) => 1 - v * v - 1 / P.b;
  let v = -1.2;
  for (let k = 0; k < 60; k++) {
    const F = f(v), d = df(v);
    if (!Number.isFinite(F) || Math.abs(d) < 1e-12) break;
    const step = F / d;
    v -= step;
    if (Math.abs(step) < 1e-14) break;
  }
  return { v, w: (v + P.a) / P.b };
}

/* CFL-safe time step for the explicit scheme. */
export function safeDt(dtRequested, dx, Dv, Dw) {
  const lim = 0.15 * dx * dx / Math.max(Dv, Dw, 1e-6);
  return Math.min(dtRequested, lim);
}

export function createFHN(opts = {}) {
  const Nx = opts.Nx ?? 64, Ny = opts.Ny ?? 64;   // Ny = 1 -> 1D cable
  const dx = opts.dx ?? 0.5;
  const P = Object.assign({}, FHN_DEFAULTS, opts);
  const boundary = opts.boundary === 'periodic' ? 'periodic' : 'neumann';
  const twoD = Ny > 1;

  const n = Nx * Ny;
  const v = new Float32Array(n), w = new Float32Array(n);
  const v2 = new Float32Array(n), w2 = new Float32Array(n);
  const Iext = new Float32Array(n);
  const mask = new Uint8Array(n); // 1 = obstacle (no-flux interior)
  const eq = restingEquilibrium(P, 0);
  v.fill(eq.v); w.fill(eq.w);

  const idx = (i, j) => j * Nx + i;

  function at(arr, i, j) {
    if (boundary === 'periodic') {
      i = ((i % Nx) + Nx) % Nx;
      if (twoD) j = ((j % Ny) + Ny) % Ny; else j = 0;
      return arr[j * Nx + i];
    }
    /* neumann: mirror ghost cells */
    if (i < 0) i = 0; else if (i >= Nx) i = Nx - 1;
    if (twoD) { if (j < 0) j = 0; else if (j >= Ny) j = Ny - 1; }
    else j = 0;
    return arr[j * Nx + i];
  }

  function laplacian(arr, i, j, out) {
    const c = arr[j * Nx + i];
    const E = at(arr, i + 1, j), W = at(arr, i - 1, j);
    let N = c, S = c, NE = c, NW = c, SE = c, SW = c;
    if (twoD) {
      N = at(arr, i, j + 1); S = at(arr, i, j - 1);
      NE = at(arr, i + 1, j + 1); NW = at(arr, i - 1, j + 1);
      SE = at(arr, i + 1, j - 1); SW = at(arr, i - 1, j - 1);
    }
    const sum4 = E + W + N + S;
    const sumDiag = NE + NW + SE + SW;
    return (4 * sum4 + sumDiag - 20 * c) / (6 * dx * dx);
  }

  function step(dtRequested) {
    const dt = safeDt(dtRequested, dx, P.D_v, P.D_w);
    for (let j = 0; j < Ny; j++) {
      for (let i = 0; i < Nx; i++) {
        const k = idx(i, j);
        if (mask[k]) { v2[k] = v[k]; w2[k] = w[k]; continue; }
        const lv = laplacian(v, i, j);
        const lw = P.D_w > 0 ? laplacian(w, i, j) : 0;
        const vv = v[k], ww = w[k];
        let dv = P.D_v * lv + vv - (vv * vv * vv) / 3 - ww + Iext[k];
        let dw = P.D_w * lw + P.eps * (vv + P.a - P.b * ww);
        let nv = vv + dt * dv, nw = ww + dt * dw;
        if (!Number.isFinite(nv)) nv = eq.v;
        if (!Number.isFinite(nw)) nw = eq.w;
        v2[k] = nv; w2[k] = nw;
      }
    }
    v.set(v2); w.set(w2);
    return dt;
  }

  /* --- stimulation protocols --- */
  function stimulateRect(x0, y0, x1, y1, amp) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) Iext[idx(i, j)] = amp;
  }
  function clearStimulus() { Iext.fill(0); }

  function setMask(x0, y0, x1, y1) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) mask[idx(i, j)] = 1;
  }

  /* S1–S2 cross-field spiral: planar S1 wave, then a perpendicular S2 block
     during the vulnerable window. Returns nothing; caller runs steps between. */
  function s1s2(dt, opts2 = {}) {
    const s1 = opts2.s1 ?? 1.0, s2 = opts2.s2 ?? 1.0;
    const dur1 = opts2.dur1 ?? 10, dur2 = opts2.dur2 ?? 10;
    const gap = opts2.gap ?? 30;
    /* S1: left edge strip */
    for (let j = 0; j < Ny; j++) for (let i = 0; i < 3; i++) Iext[idx(i, j)] = s1;
    for (let k = 0; k < Math.round(dur1 / dt); k++) step(dt);
    clearStimulus();
    for (let k = 0; k < Math.round(gap / dt); k++) step(dt);
    /* S2: bottom half block, perpendicular to S1 */
    for (let j = 0; j < Math.floor(Ny / 2); j++) for (let i = 0; i < Nx; i++) Iext[idx(i, j)] = s2;
    for (let k = 0; k < Math.round(dur2 / dt); k++) step(dt);
    clearStimulus();
  }

  /* Phase singularity (spiral tip) count via closed-loop line integral of
     atan2(w - w_mid, v - v_mid) around 2x2 plaquettes. */
  function phaseSingularities() {
    const wMid = eq.w, vMid = eq.v;
    let count = 0;
    const ang = (i, j) => Math.atan2(w[idx(i, j)] - wMid, v[idx(i, j)] - vMid);
    for (let j = 0; j < Ny - 1; j++) for (let i = 0; i < Nx - 1; i++) {
      const a = ang(i, j), b = ang(i + 1, j), c = ang(i + 1, j + 1), d = ang(i, j + 1);
      let sum = 0;
      const wrap = (x) => { while (x > Math.PI) x -= 2 * Math.PI; while (x < -Math.PI) x += 2 * Math.PI; return x; };
      sum += wrap(b - a); sum += wrap(c - b); sum += wrap(d - c); sum += wrap(a - d);
      if (Math.abs(sum) > Math.PI) count++;
    }
    return count;
  }

  return { Nx, Ny, dx, P, boundary, v, w, Iext, mask, eq,
    step, stimulateRect, clearStimulus, setMask, s1s2, phaseSingularities };
}

export default { FHN_DEFAULTS, restingEquilibrium, safeDt, createFHN };
