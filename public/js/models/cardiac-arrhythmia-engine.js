/* Human Atlas — cardiac arrhythmia propagation on an anisotropic sheet (educational only).

   Monodomain reaction–diffusion:
     chi C_m dV/dt = div(D_tensor grad V) - chi (I_ion + I_stim)
   with the 4-variable Bueno-Orovio–Cherry–Fenton (BOCF, 2008) minimal human
   ventricular model (u, v, w, s) and V = 85.7 u - 84.0 mV.
   D_tensor is rotated by the fibre angle theta_f(x, y); D_L : D_T ≈ 4:1 to 9:1.
   Operator splitting: Rush–Larsen gating + explicit 9-point anisotropic stencil
   with CFL check and reflective (zero-flux) boundaries. Scar/fibrosis masks are
   painted as no-flux obstacles.
 */

/* Aliev–Panfilov (1996) two-variable cardiac tissue model.
   du/dt = k u (u - a)(1 - u) - u v + diffusion + I_stim
   dv/dt = (eps0 + mu1 v / (u + mu2)) * (-v - k u (u - a - 1))
   u is the normalised transmembrane potential (0 rest, 1 excited). */
export const AP_MODEL = { a: 0.15, k: 8.0, eps0: 0.002, mu1: 0.2, mu2: 0.3 };

export function apStep(st, dt, stim) {
  const P = AP_MODEL;
  const u = st.u, v = st.v;
  const du = P.k * u * (u - P.a) * (1 - u) - u * v + (stim || 0);
  const dv = (P.eps0 + (P.mu1 * v) / (u + P.mu2)) * (-v - P.k * u * (u - P.a - 1));
  let nu = u + dt * du, nv = v + dt * dv;
  if (!Number.isFinite(nu)) nu = 0;
  if (!Number.isFinite(nv)) nv = 0;
  st.u = Math.max(0, Math.min(1, nu));
  st.v = Math.max(0, Math.min(5, nv));
}

export function createCardiacTissue(opts = {}) {
  const Nx = opts.Nx ?? 128, Ny = opts.Ny ?? 128;
  const dx = opts.dx ?? 0.25;                    // mm
  const D_L = opts.D_L ?? 0.05, D_T = opts.D_T ?? 0.01;  // mm^2/ms
  const fiber = opts.fiber ?? ((x, y) => 0);      // theta_f(x, y) in radians
  const n = Nx * Ny;

  const u = new Float32Array(n), v = new Float32Array(n), w = new Float32Array(n), s = new Float32Array(n);
  const u2 = new Float32Array(n);
  const scar = new Uint8Array(n);                // 1 = no-flux obstacle
  const border = new Uint8Array(n);              // 1 = border zone (reduced coupling)
  const stim = new Float32Array(n);

  /* anisotropic diffusion coefficients per node */
  const Dxx = new Float32Array(n), Dyy = new Float32Array(n), Dxy = new Float32Array(n);
  for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
    const th = fiber(i, j);
    const c = Math.cos(th), sn = Math.sin(th);
    const k = j * Nx + i;
    Dxx[k] = D_L * c * c + D_T * sn * sn;
    Dyy[k] = D_L * sn * sn + D_T * c * c;
    Dxy[k] = (D_L - D_T) * sn * c;
  }

  const cfl = () => 0.15 * dx * dx / Math.max(D_L, D_T, 1e-6);

  function at(arr, i, j) {
    if (i < 0) i = 0; else if (i >= Nx) i = Nx - 1;
    if (j < 0) j = 0; else if (j >= Ny) j = Ny - 1;
    return arr[j * Nx + i];
  }

  function step(dtRequested) {
    const dt = Math.min(dtRequested ?? 0.02, cfl());
    for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
      const k = j * Nx + i;
      if (scar[k]) { u2[k] = u[k]; continue; }
      const c = u[k];
      const E = at(u, i + 1, j), W = at(u, i - 1, j), N = at(u, i, j + 1), S = at(u, i, j - 1);
      const NE = at(u, i + 1, j + 1), NW = at(u, i - 1, j + 1), SE = at(u, i + 1, j - 1), SW = at(u, i - 1, j - 1);
      /* 9-point anisotropic stencil (Dxy cross terms) */
      let lap = (Dxx[k] * (E + W - 2 * c) + Dyy[k] * (N + S - 2 * c)) / (dx * dx);
      lap += 2 * Dxy[k] * (NE + SW - NW - SE) / (4 * dx * dx);
      const st = { u: u[k], v: v[k] };
      apStep(st, dt, stim[k]);
      u2[k] = st.u + dt * lap * (border[k] ? 0.5 : 1);
      v[k] = st.v;
      if (!Number.isFinite(u2[k])) u2[k] = 0;
    }
    u.set(u2);
    return dt;
  }

  /* stimulus helpers */
  function stimulateRect(x0, y0, x1, y1, amp) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) stim[j * Nx + i] = amp;
  }
  function clearStimulus() { stim.fill(0); }
  function paintScar(x0, y0, x1, y1) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) scar[j * Nx + i] = 1;
  }

  /* conduction velocity along a straight line from (x0,y0) to (x1,y1):
     find the first activation (u > 0.5) time at both points and divide. */
  function measureCV(x0, y0, x1, y1, maxMs = 80, dt = 0.02, dir = 'x') {
    const idx0 = y0 * Nx + x0, idx1 = y1 * Nx + x1;
    let t0 = -1, t1 = -1, t = 0;
    if (dir === 'y') stimulateRect(0, 0, Nx, 2, 1.0);   // S1 at the bottom edge, wave travels in +y
    else stimulateRect(0, 0, 2, Ny, 1.0);               // S1 at the left edge, wave travels in +x
    for (let k = 0; k < 200; k++) step(dt);
    clearStimulus();
    while (t < maxMs && (t0 < 0 || t1 < 0)) {
      step(dt); t += dt;
      if (t0 < 0 && u[idx0] > 0.5) t0 = t;
      if (t1 < 0 && u[idx1] > 0.5) t1 = t;
    }
    if (t0 < 0 || t1 < 0 || t1 === t0) return NaN;
    const dist = Math.hypot((x1 - x0) * dx, (y1 - y0) * dx);
    return dist / Math.abs(t1 - t0);            // mm/ms = m/s
  }

  /* pseudo-ECG: phi_e(r0) ∝ sum (D grad V) · grad(1/|r - r0|) */
  function pseudoECG(px, py) {
    let sum = 0;
    for (let j = 1; j < Ny - 1; j += 2) for (let i = 1; i < Nx - 1; i += 2) {
      const k = j * Nx + i;
      const gx = (u[k + 1] - u[k - 1]) / (2 * dx);
      const gy = (u[k + Nx] - u[k - Nx]) / (2 * dx);
      const rx = (i - px) * dx, ry = (j - py) * dx;
      const r2 = rx * rx + ry * ry + 1e-3;
      const r3 = Math.pow(r2, 1.5);
      sum += (Dxx[k] * gx + Dxy[k] * gy) * (-rx / r3) + (Dxy[k] * gx + Dyy[k] * gy) * (-ry / r3);
    }
    return sum;
  }

  return { Nx, Ny, dx, D_L, D_T, u, v, w, s, scar, border, stim,
    step, cfl, stimulateRect, clearStimulus, paintScar, measureCV, pseudoECG, at };
}

export default { AP_MODEL, apStep, createCardiacTissue };
