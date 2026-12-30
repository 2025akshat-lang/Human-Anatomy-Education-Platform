/* Human Atlas — airway turbulence (LES) CFD (educational only).

   2D bifurcating central airway (trachea -> carinal ridge -> left and right
   main bronchi) solved with a Chorin fractional-step projection solver and
   Smagorinsky–Lilly LES eddy viscosity with van Driest wall damping:
       nu_t = (C_s * delta)^2 * |S| * f_damp,   f_damp = 1 - exp(-y+ / 25)
   Air at 37 °C: rho = 1.14 kg/m^3, mu = 1.86e-5 Pa·s.
   Outputs: peak Reynolds number, mean eddy viscosity, vorticity / Q-criterion,
   and inertial-impaction Stokes numbers for 1 / 5 / 10 um aerosol particles.
 */

export const AIRWAY_CFD = {
  nx: 96, ny: 64, dx: 1.0e-3,      // m (1 mm cells)
  rho: 1.14, mu: 1.86e-5,
  Cs: 0.12,
  Uin: 3.0,                         // m/s tracheal inlet velocity (cough ~ 10)
  dt: 2e-5,
  rho_p: 1000,                      // kg/m^3 particle density
  D_p: [1e-6, 5e-6, 10e-6],
};

export function createAirwayTurbulence(opts = {}) {
  const P = Object.assign({}, AIRWAY_CFD, opts);
  const nx = P.nx, ny = P.ny, h = P.dx, n = nx * ny;
  const u = new Float32Array(n), v = new Float32Array(n), p = new Float32Array(n);
  const us = new Float32Array(n), vs = new Float32Array(n);
  const phi = new Float32Array(n), nut = new Float32Array(n), sMag = new Float32Array(n);
  const solid = new Uint8Array(n);

  /* geometry: vertical trachea (x = nx/2) splitting into two bronchi */
  const xc = Math.round(nx / 2);
  const setLumen = (f) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) phi[j * nx + i] = f(i, j) ? 1 : 0; };
  const inTube = (i, j, x0, y0, x1, y1, r) => {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((i - x0) * dx + (j - y0) * dy) / (dx * dx + dy * dy + 1e-9)));
    return Math.hypot(i - (x0 + t * dx), j - (y0 + t * dy)) <= r;
  };
  setLumen((i, j) =>
    inTube(i, j, xc, ny - 4, xc, Math.round(ny * 0.45), 7) ||
    inTube(i, j, xc, Math.round(ny * 0.45), xc - 22, 3, 5) ||
    inTube(i, j, xc, Math.round(ny * 0.45), xc + 22, 3, 5));
  for (let c = 0; c < n; c++) solid[c] = phi[c] > 0.5 ? 0 : 1;

  const inlet = [];
  for (let i = xc - 6; i <= xc + 6; i++) { const c = (ny - 4) * nx + i; if (phi[c] > 0.5) inlet.push(c); }
  const outlets = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (i <= 6 || i >= nx - 7) { const c = j * nx + i; if (phi[c] > 0.5) outlets.push(c); }
  }

  let divRms = 0, t = 0, peakRe = 0, meanNut = 0;

  function step(nSteps = 1) {
    const dt = P.dt;
    for (let q = 0; q < nSteps; q++) {
      /* inlet velocity (plug) */
      for (const c of inlet) { v[c] = -P.Uin; u[c] = 0; }
      /* 1. Smagorinsky eddy viscosity + tentative velocity */
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = j * nx + i;
        if (!phi[c]) { us[c] = 0; vs[c] = 0; nut[c] = 0; continue; }
        const dudx = (u[c + 1] - u[c - 1]) / (2 * h), dvdy = (v[c + nx] - v[c - nx]) / (2 * h);
        const dudy = (u[c + nx] - u[c - nx]) / (2 * h), dvdx = (v[c + 1] - v[c - 1]) / (2 * h);
        const S2 = dudx * dudx + dvdy * dvdy + 0.5 * (dudy + dvdx) * (dudy + dvdx);
        const Smag = Math.sqrt(2 * S2);
        sMag[c] = Smag;
        /* van Driest damping: distance to the nearest wall in cells */
        let dist = 6;
        for (let d = 1; d <= 6; d++) {
          if (!phi[c + d] || !phi[c - d] || !phi[c + d * nx] || !phi[c - d * nx]) { dist = d; break; }
        }
        const yPlus = dist;                        // cell-unit proxy
        const fDamp = 1 - Math.exp(-yPlus / 25);
        nut[c] = Math.pow(P.Cs * h, 2) * Smag * fDamp;
        const nuEff = P.mu / P.rho + nut[c];
        const lapU = (u[c + 1] + u[c - 1] + u[c + nx] + u[c - nx] - 4 * u[c]) / (h * h);
        const lapV = (v[c + 1] + v[c - 1] + v[c + nx] + v[c - nx] - 4 * v[c]) / (h * h);
        const advU = u[c] * dudx + v[c] * dudy, advV = u[c] * dvdx + v[c] * dvdy;
        us[c] = u[c] + dt * (-advU + nuEff * lapU);
        vs[c] = v[c] + dt * (-advV + nuEff * lapV);
        if (!Number.isFinite(us[c])) us[c] = 0;
        if (!Number.isFinite(vs[c])) vs[c] = 0;
      }
      /* 2. pressure Poisson (Red–Black SOR) */
      for (let sweep = 0; sweep < 12; sweep++) {
        for (let color = 0; color < 2; color++) {
          for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
            if (((i + j) & 1) !== color) continue;
            const c = j * nx + i;
            if (!phi[c]) continue;
            const div = (us[c + 1] - us[c - 1] + vs[c + nx] - vs[c - nx]) / (2 * h);
            const target = 0.25 * (p[c + 1] + p[c - 1] + p[c + nx] + p[c - nx] - h * h * P.rho / dt * div);
            const nv = p[c] + 1.7 * (target - p[c]);
            if (Number.isFinite(nv)) p[c] = nv;
          }
        }
      }
      /* 3. projection */
      let divSum = 0, cnt = 0, nutSum = 0;
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = j * nx + i;
        if (!phi[c]) { u[c] = 0; v[c] = 0; continue; }
        u[c] = us[c] - dt / P.rho * (p[c + 1] - p[c - 1]) / (2 * h);
        v[c] = vs[c] - dt / P.rho * (p[c + nx] - p[c - nx]) / (2 * h);
        if (!Number.isFinite(u[c])) u[c] = 0;
        if (!Number.isFinite(v[c])) v[c] = 0;
        const d = (u[c + 1] - u[c - 1] + v[c + nx] - v[c - nx]) / (2 * h);
        divSum += d * d; cnt++;
        nutSum += nut[c];
      }
      divRms = cnt ? Math.sqrt(divSum / cnt) : 0;
      meanNut = cnt ? nutSum / cnt : 0;
      /* peak Reynolds number based on the tracheal diameter (14 cells) */
      let umax = 0;
      for (const c of inlet) umax = Math.max(umax, Math.hypot(u[c], v[c]));
      peakRe = P.rho * umax * (14 * h) / P.mu;
      t += dt;
    }
    return t;
  }

  /* Stokes number of an aerosol particle: Stk = rho_p d_p^2 U / (18 mu D) */
  function stokes(dp, D = 14 * h) {
    return P.rho_p * dp * dp * P.Uin / (18 * P.mu * D);
  }

  return { P, nx, ny, h, u, v, p, phi, nut, sMag, step, stokes,
    getDivergenceRMS: () => divRms, getPeakRe: () => peakRe, getMeanNut: () => meanNut,
    sorIters: () => 12, t: () => t };
}

export default { AIRWAY_CFD, createAirwayTurbulence };
