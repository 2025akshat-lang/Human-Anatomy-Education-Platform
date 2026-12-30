/* Human Atlas — excitable tissue reaction–diffusion sandbox (educational only).

   Three canonical kinetics on the same 2D tissue geometry, selectable side by side:
     barkley        du/dt = D lap(u) + (1/eps) u (1-u)(u - (v+b)/a);  dv/dt = u - v
     aliev-panfilov du/dt = D lap(u) - k u (u-a)(u-1) - u v;         dv/dt = (eps0 + mu1 v/(u+mu2))(-v - k u (u-a-1))
     oregonator     du/dt = D lap(u) + (1/eps)(u - u^2 - f v (u-q)/(u+q)); dv/dt = u - v
   9-point isotropic Laplacian, CFL guard, neumann / periodic boundaries and a
   spatially varying conductivity field D(x, y) for obstacle / gap-junction painting.
 */

export const KINETICS = {
  barkley: { a: 0.75, b: 0.01, eps: 0.08, D: 1.0 },
  'aliev-panfilov': { a: 0.15, k: 8.0, eps0: 0.002, mu1: 0.2, mu2: 0.3, D: 1.0 },
  oregonator: { eps: 0.02, f: 1.4, q: 0.002, D: 1.0 },
};

export function createExcitableTissue(opts = {}) {
  const Nx = opts.Nx ?? 128, Ny = opts.Ny ?? 128;
  const dx = opts.dx ?? 0.5;
  const kind = KINETICS[opts.kind] ? opts.kind : 'barkley';
  const P = Object.assign({}, KINETICS[kind], opts.params || {});
  const D0 = opts.D ?? P.D;
  const boundary = opts.boundary === 'periodic' ? 'periodic' : 'neumann';
  const n = Nx * Ny;

  const u = new Float32Array(n), v = new Float32Array(n);
  const u2 = new Float32Array(n), v2 = new Float32Array(n);
  const Dfield = new Float32Array(n).fill(D0);
  const stim = new Float32Array(n);

  const cfl = () => 0.15 * dx * dx / Math.max(D0, 1e-6);

  function at(arr, i, j) {
    if (boundary === 'periodic') { i = ((i % Nx) + Nx) % Nx; j = ((j % Ny) + Ny) % Ny; }
    else { if (i < 0) i = 0; else if (i >= Nx) i = Nx - 1; if (j < 0) j = 0; else if (j >= Ny) j = Ny - 1; }
    return arr[j * Nx + i];
  }

  function reaction(uu, vv, du, dv) {
    if (kind === 'barkley') {
      du[0] = (1 / P.eps) * uu * (1 - uu) * (uu - (vv + P.b) / P.a);
      dv[0] = uu - vv;
    } else if (kind === 'aliev-panfilov') {
      du[0] = -P.k * uu * (uu - P.a) * (uu - 1) - uu * vv;
      dv[0] = (P.eps0 + P.mu1 * vv / (uu + P.mu2)) * (-vv - P.k * uu * (uu - P.a - 1));
    } else {
      du[0] = (1 / P.eps) * (uu - uu * uu - P.f * vv * (uu - P.q) / (uu + P.q));
      dv[0] = uu - vv;
    }
  }

  function step(dtRequested) {
    const dt = Math.min(dtRequested ?? 0.02, cfl());
    const du = [0], dv = [0];
    for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
      const k = j * Nx + i;
      const c = u[k];
      const E = at(u, i + 1, j), W = at(u, i - 1, j), N = at(u, i, j + 1), S = at(u, i, j - 1);
      const NE = at(u, i + 1, j + 1), NW = at(u, i - 1, j + 1), SE = at(u, i + 1, j - 1), SW = at(u, i - 1, j - 1);
      const lap = (4 * (E + W + N + S) + (NE + NW + SE + SW) - 20 * c) / (6 * dx * dx);
      reaction(u[k], v[k], du, dv);
      let nu = c + dt * (Dfield[k] * lap + du[0] + stim[k]);
      let nv = v[k] + dt * dv[0];
      if (!Number.isFinite(nu)) nu = 0;
      if (!Number.isFinite(nv)) nv = 0;
      u2[k] = nu; v2[k] = nv;
    }
    u.set(u2); v.set(v2);
    return dt;
  }

  function paintD(x0, y0, x1, y1, value) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) Dfield[j * Nx + i] = value;
  }
  function stimulateRect(x0, y0, x1, y1, amp) {
    for (let j = Math.max(0, y0); j < Math.min(Ny, y1); j++)
      for (let i = Math.max(0, x0); i < Math.min(Nx, x1); i++) stim[j * Nx + i] = amp;
  }
  function clearStimulus() { stim.fill(0); }

  return { Nx, Ny, dx, kind, P, u, v, Dfield, stim, step, cfl, paintD, stimulateRect, clearStimulus };
}

export default { KINETICS, createExcitableTissue };
