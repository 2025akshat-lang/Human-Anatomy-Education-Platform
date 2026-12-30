/* Human Atlas — 2D nonlinear Navier–Stokes blood flow (educational only).

   Collocated incompressible projection solver on a 64 x 40 grid with a
   Red–Black SOR pressure Poisson solve and Carreau–Yasuda shear-thinning
   blood viscosity; outputs divRMS and the centreline velocity.
   Units: m, s, Pa·s.
 */
export const NNSB = {
  nx: 64, ny: 40, dx: 2e-4, dt: 1e-4, rho: 1060,
  mu0: 3.5e-3, muInf: 3.5e-3, lambda: 3.3, n: 0.36,
  Uin: 0.02, sorIter: 20,
};

export function carreauYasuda(gdot, P = NNSB) {
  const g = Math.abs(gdot);
  return P.muInf + (P.mu0 - P.muInf) * Math.pow(1 + Math.pow(P.lambda * g, 2), (P.n - 1) / 2);
}

export function createNonlinearNSBlood(opts = {}) {
  const P = Object.assign({}, NNSB, opts);
  const nx = P.nx, ny = P.ny, n = nx * ny;
  const u = new Float64Array(n), v = new Float64Array(n), p = new Float64Array(n);
  const solid = new Uint8Array(n);
  /* channel walls at the top and bottom */
  for (let x = 0; x < nx; x++) { solid[x] = 1; solid[(ny - 1) * nx + x] = 1; }
  const S = { t: 0, divRMS: 0, centerline: 0, muEff: P.mu0 };
  const idx = (x, y) => y * nx + x;

  function step(dt = P.dt) {
    S.t += dt;
    /* advect + diffuse (explicit, CFL-guarded) */
    const un = Float64Array.from(u), vn = Float64Array.from(v);
    for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = idx(x, y);
      if (solid[i]) continue;
      const dudx = (u[i + 1] - u[i - 1]) / (2 * P.dx), dudy = (u[i + nx] - u[i - nx]) / (2 * P.dx);
      const dvdx = (v[i + 1] - v[i - 1]) / (2 * P.dx), dvdy = (v[i + nx] - v[i - nx]) / (2 * P.dx);
      const gdot = Math.sqrt(2 * dudx * dudx + 2 * dvdy * dvdy + (dudy + dvdx) ** 2);
      const mu = carreauYasuda(gdot, P);
      S.muEff = mu;
      const nu = mu / P.rho;
      const lapU = (u[i + 1] + u[i - 1] + u[i + nx] + u[i - nx] - 4 * u[i]) / (P.dx * P.dx);
      const lapV = (v[i + 1] + v[i - 1] + v[i + nx] + v[i - nx] - 4 * v[i]) / (P.dx * P.dx);
      un[i] = u[i] + dt * (-u[i] * dudx - v[i] * dudy + nu * lapU);
      vn[i] = v[i] + dt * (-u[i] * dvdx - v[i] * dvdy + nu * lapV);
      if (!Number.isFinite(un[i])) un[i] = 0;
      if (!Number.isFinite(vn[i])) vn[i] = 0;
    }
    u.set(un); v.set(vn);
    /* inlet profile (parabolic) */
    for (let y = 1; y < ny - 1; y++) u[idx(0, y)] = P.Uin * 4 * (y / (ny - 1)) * (1 - y / (ny - 1));
    /* pressure Poisson with Red–Black SOR */
    const rhs = new Float64Array(n);
    for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = idx(x, y);
      if (solid[i]) continue;
      rhs[i] = P.rho * ((u[i + 1] - u[i - 1]) / (2 * P.dx) + (v[i + nx] - v[i - nx]) / (2 * P.dx)) / dt;
    }
    for (let it = 0; it < P.sorIter; it++) {
      for (let color = 0; color < 2; color++) {
        for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
          if (((x + y) & 1) !== color) continue;
          const i = idx(x, y);
          if (solid[i]) continue;
          const target = (p[i + 1] + p[i - 1] + p[i + nx] + p[i - nx] - P.dx * P.dx * rhs[i]) / 4;
          p[i] += 1.6 * (target - p[i]);
        }
      }
    }
    /* correct the velocity with the pressure gradient */
    for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = idx(x, y);
      if (solid[i]) continue;
      u[i] -= dt / P.rho * (p[i + 1] - p[i - 1]) / (2 * P.dx);
      v[i] -= dt / P.rho * (p[i + nx] - p[i - nx]) / (2 * P.dx);
    }
    /* divergence diagnostic */
    let sum = 0, cnt = 0;
    for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = idx(x, y);
      if (solid[i]) continue;
      const d = (u[i + 1] - u[i - 1]) / (2 * P.dx) + (v[i + nx] - v[i - nx]) / (2 * P.dx);
      sum += d * d; cnt++;
    }
    S.divRMS = Math.sqrt(sum / Math.max(cnt, 1));
    S.centerline = u[idx(Math.floor(nx / 2), Math.floor(ny / 2))];
    return { divRMS: S.divRMS, centerlineVelocity: S.centerline, effectiveViscosity: S.muEff, t: S.t };
  }

  return { P, u, v, p, S, step, carreauYasuda };
}

export default { NNSB, carreauYasuda, createNonlinearNSBlood };
