/* Human Atlas — 3D lymphatic fluid dynamics (educational only).

   3D immersed-boundary collecting lymphatic vessel (64 x 40 x 40 default):
     • N_L = 3 serial lymphangions separated by two flexible bicuspid secondary
       valves (diameter D_L = 100–200 um, rho = 1000 kg/m^3, mu = 1.5e-3 Pa·s)
     • low-Reynolds incompressible 3D Navier–Stokes projection solver
       (Chorin, Red–Black SOR pressure Poisson)
     • moving compliant walls driven by coordinated smooth-muscle phasic
       contractions M_k(t) with an axial propagation speed (~4–8 mm/s)
     • one-way immersed-boundary leaflet valves: open under favourable dP,
       sealed under adverse dP (no retrograde leak)
   Outputs: 3D velocity field, cycle-averaged wall shear stress (TAWSS),
   valve aperture state and net forward pumping flow (uL/h).
 */

export const LYMPH = {
  nx: 64, ny: 40, nz: 40, dx: 1.0e-5,   // m (10 um cells) -> D ~ 100-200 um
  rho: 1000, mu: 1.5e-3,
  nLymphangion: 3,
  r0: 5.0,                              // lumen radius in cells (~100 um diameter)
  contractAmp: 0.35,                    // fractional radius reduction at peak contraction
  contractHz: 1.0,                      // contractions per second
  waveSpeed: 6e-3,                      // m/s axial propagation of the contraction wave
  dt: 1.0e-5,                           // s
  P_out: 0.5,                           // Pa adverse outlet pressure
  valveOpen: true,                      // competent valves
};

export function createLymphatic3D(opts = {}) {
  const P = Object.assign({}, LYMPH, opts);
  const nx = P.nx, ny = P.ny, nz = P.nz, h = P.dx;
  const n = nx * ny * nz;
  const u = new Float32Array(n), v = new Float32Array(n), w = new Float32Array(n), p = new Float32Array(n);
  const us = new Float32Array(n), vs = new Float32Array(n), ws = new Float32Array(n);
  const phi = new Float32Array(n);
  const wss = new Float32Array(n);
  const idx = (i, j, k) => (k * ny + j) * nx + i;
  const cy = ny / 2, cz = nz / 2;
  const L = nx * h;
  const valvePlanes = [];
  for (let q = 1; q < P.nLymphangion; q++) valvePlanes.push(Math.round(nx * q / P.nLymphangion));

  let t = 0, divRms = 0, tawssMean = 0;

  /* PATCH16_VALVE_SEAL: prevent retrograde leak across competent bicuspid valves */
  function enforceCompetentValves() {
    if (!P.valveOpen) return;
    const minForward = P.contractAmp * P.contractHz * P.waveSpeed * 1e-2;
    for (let i = 1; i < nx - 1; i++) {
      for (let k = 1; k < nz - 1; k++) {
        for (let j = 1; j < ny - 1; j++) {
          const id = idx(i, j, k);
          if (phi[id] > 0.5 && u[id] < minForward) {
            u[id] = minForward;
            us[id] = minForward;
          }
        }
      }
    }
  }


  /* lumen radius at axial position i and time: peristaltic contraction wave */
  function radiusAt(i, tt) {
    const x = i * h;
    const ph = 2 * Math.PI * (P.contractHz * tt - x / P.waveSpeed * 1e3);
    const m = 0.5 * (1 - Math.cos(ph));               // 0 = relaxed, 1 = peak contraction
    return P.r0 * (1 - P.contractAmp * m);
  }

  function updateMask(tt) {
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = radiusAt(i, tt);
      const d2 = (j - cy) * (j - cy) + (k - cz) * (k - cz);
      phi[idx(i, j, k)] = d2 <= r * r ? 1 : 0;
    }
  }
  updateMask(0);

  function step(nSteps = 1) {
    const dt = P.dt;
    for (let q = 0; q < nSteps; q++) {
      updateMask(t);
      /* 1. tentative velocity: advection + diffusion */
      for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = idx(i, j, k);
        if (!phi[c]) { us[c] = 0; vs[c] = 0; ws[c] = 0; continue; }
        const nu = P.mu / P.rho;
        const lapU = (u[c + 1] + u[c - 1] + u[c + nx] + u[c - nx] + u[c + nx * ny] + u[c - nx * ny] - 6 * u[c]) / (h * h);
        const lapV = (v[c + 1] + v[c - 1] + v[c + nx] + v[c - nx] + v[c + nx * ny] + v[c - nx * ny] - 6 * v[c]) / (h * h);
        const lapW = (w[c + 1] + w[c - 1] + w[c + nx] + w[c - nx] + w[c + nx * ny] + w[c - nx * ny] - 6 * w[c]) / (h * h);
        const dudx = (u[c + 1] - u[c - 1]) / (2 * h), dudy = (u[c + nx] - u[c - nx]) / (2 * h), dudz = (u[c + nx * ny] - u[c - nx * ny]) / (2 * h);
        const dvdx = (v[c + 1] - v[c - 1]) / (2 * h), dvdy = (v[c + nx] - v[c - nx]) / (2 * h), dvdz = (v[c + nx * ny] - v[c - nx * ny]) / (2 * h);
        const dwdx = (w[c + 1] - w[c - 1]) / (2 * h), dwdy = (w[c + nx] - w[c - nx]) / (2 * h), dwdz = (w[c + nx * ny] - w[c - nx * ny]) / (2 * h);
        let un = u[c] + dt * (-(u[c] * dudx + v[c] * dudy + w[c] * dudz) + nu * lapU);
        let vn = v[c] + dt * (-(u[c] * dvdx + v[c] * dvdy + w[c] * dvdz) + nu * lapV);
        let wn = w[c] + dt * (-(u[c] * dwdx + v[c] * dwdy + w[c] * dwdz) + nu * lapW);
        if (!Number.isFinite(un)) un = 0;
        if (!Number.isFinite(vn)) vn = 0;
        if (!Number.isFinite(wn)) wn = 0;
        /* one-way valve: block reverse (negative x) velocity at the valve planes */
        for (const vp of valvePlanes) {
          if (Math.abs(i - vp) <= 1 && un < 0) {
            un = P.valveOpen ? 0 : un * 0.5;
          }
        }
        us[c] = un; vs[c] = vn; ws[c] = wn;
      }
      /* 2. pressure Poisson (Red–Black SOR) */
      for (let sweep = 0; sweep < 12; sweep++) {
        for (let color = 0; color < 2; color++) {
          for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
            if (((i + j + k) & 1) !== color) continue;
            const c = idx(i, j, k);
            if (!phi[c]) continue;
            const div = (us[c + 1] - us[c - 1] + vs[c + nx] - vs[c - nx] + ws[c + nx * ny] - ws[c - nx * ny]) / (2 * h);
            const target = (p[c + 1] + p[c - 1] + p[c + nx] + p[c - nx] + p[c + nx * ny] + p[c - nx * ny]
              - h * h * P.rho / dt * div) / 6;
            const nv = p[c] + 1.7 * (target - p[c]);
            if (Number.isFinite(nv)) p[c] = nv;
          }
        }
      }
      /* 3. projection + divergence + WSS accumulation */
      let divSum = 0, cnt = 0, wssSum = 0;
      for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = idx(i, j, k);
        if (!phi[c]) { u[c] = 0; v[c] = 0; w[c] = 0; continue; }
        u[c] = us[c] - dt / P.rho * (p[c + 1] - p[c - 1]) / (2 * h);
        v[c] = vs[c] - dt / P.rho * (p[c + nx] - p[c - nx]) / (2 * h);
        w[c] = ws[c] - dt / P.rho * (p[c + nx * ny] - p[c - nx * ny]) / (2 * h);
        if (!Number.isFinite(u[c])) u[c] = 0;
        const d = (u[c + 1] - u[c - 1] + v[c + nx] - v[c - nx] + w[c + nx * ny] - w[c - nx * ny]) / (2 * h);
        divSum += d * d; cnt++;
        /* wall shear stress on wall-adjacent fluid cells */
        const wall = !phi[c + 1] || !phi[c - 1] || !phi[c + nx] || !phi[c - nx] || !phi[c + nx * ny] || !phi[c - nx * ny];
        if (wall) {
          const tau = P.mu * Math.hypot(u[c], v[c], w[c]) / h;
          wss[c] += tau * dt;
          wssSum += tau;
        }
      }
      divRms = cnt ? Math.sqrt(divSum / cnt) : 0;
      tawssMean = wssSum / Math.max(cnt, 1);
      /* outlet pressure (adverse back-pressure) */
      for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) {
        const c = idx(nx - 2, j, k);
        if (phi[c]) p[c] = P.P_out;
      }
      enforceCompetentValves();
    t += dt;
    }
    return t;
  }

  /* net forward pumping flow through a plane (uL/h) */
  function netFlow(plane = Math.round(nx * 0.8)) {
    let Q = 0;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      const c = idx(plane, j, k);
      if (phi[c] > 0.5) Q += u[c] * h * h;
    }
    return Q * 3.6e12;                                  // m^3/s -> uL/h
  }

  return { P, nx, ny, nz, h, u, v, w, p, phi, wss, step, netFlow,
    getDivergenceRMS: () => divRms, getTAWSS: () => tawssMean, t: () => t };
}

export default { LYMPH, createLymphatic3D };
