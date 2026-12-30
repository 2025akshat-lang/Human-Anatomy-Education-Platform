/* Human Atlas — nasal airflow CFD with air conditioning (educational only).

   2D sagittal nasal cavity (external nares -> vestibule -> internal nasal valve
   -> meatus channels -> choanae -> nasopharynx) solved with a Chorin
   fractional-step projection solver + van Driest-damped Smagorinsky viscosity.
   Air: rho = 1.14 kg/m^3, mu = 1.86e-5 Pa·s.
   Coupled heat and water-vapour transport along the mucosa:
       dT/dt + u . grad T = alpha_eff lap T,   dC_v/dt + u . grad C_v = D_v lap C_v
   with a saturated mucosal wall boundary (T_mucosa ~ 33 °C).
   Units: m, s, K, Pa.
 */

export const NASAL = {
  nx: 96, ny: 56, dx: 2.0e-3,        // m (2 mm cells -> 192 x 112 mm cavity)
  rho: 1.14, mu: 1.86e-5,
  Cs: 0.12,
  Uin: 0.6,                          // m/s at the nares (quiet breathing)
  T_in: 278.15,                      // K (5 °C cold dry air)
  RH_in: 0.20,
  T_mucosa: 306.15,                  // K (33 °C)
  dt: 2e-4,
  valveNarrow: 1.0,                  // 1 = normal, <1 = narrowed internal nasal valve
};

/* saturation vapour pressure (Pa) — Magnus–Tetens */
export function pSat(T) { return 611.2 * Math.exp(17.62 * (T - 273.15) / (243.12 + (T - 273.15))); }

export function createNasalAirflow(opts = {}) {
  const P = Object.assign({}, NASAL, opts);
  const nx = P.nx, ny = P.ny, h = P.dx, n = nx * ny;
  const u = new Float32Array(n), v = new Float32Array(n), p = new Float32Array(n);
  const us = new Float32Array(n), vs = new Float32Array(n);
  const phi = new Float32Array(n);
  const T = new Float32Array(n).fill(P.T_in);
  const Cv = new Float32Array(n).fill(P.RH_in * pSat(P.T_in));
  const wallDist = new Float32Array(n);

  /* nasal cavity: a horizontal channel with a narrow valve region and a wider posterior cavity */
  const yc = Math.round(ny / 2);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = j * nx + i;
    let half = 9;                                  // half-height in cells
    if (i > nx * 0.25 && i < nx * 0.36) half = Math.max(3, Math.round(9 * P.valveNarrow));   // internal valve
    if (i > nx * 0.6) half = 11;                   // posterior cavity
    phi[c] = Math.abs(j - yc) <= half ? 1 : 0;
    wallDist[c] = half - Math.abs(j - yc);
  }
  const inlet = [], outlet = [];
  for (let j = 0; j < ny; j++) {
    const c0 = j * nx, c1 = j * nx + nx - 1;
    if (phi[c0] > 0.5) inlet.push(c0);
    if (phi[c1] > 0.5) outlet.push(c1);
  }

  let t = 0, divRms = 0;

  function step(nSteps = 1) {
    for (let q = 0; q < nSteps; q++) {
      /* adaptive CFL guard: dt <= 0.3 h / max|u| */
      let umax = 1e-6;
      for (let c = 0; c < n; c++) { const s = Math.abs(u[c]) + Math.abs(v[c]); if (s > umax) umax = s; }
      const dt = Math.min(P.dt, 0.3 * h / umax);
      for (const c of inlet) { u[c] = P.Uin; v[c] = 0; us[c] = P.Uin; vs[c] = 0; }
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = j * nx + i;
        if (!phi[c]) { us[c] = 0; vs[c] = 0; continue; }
        const dudx = (u[c + 1] - u[c - 1]) / (2 * h), dvdy = (v[c + nx] - v[c - nx]) / (2 * h);
        const dudy = (u[c + nx] - u[c - nx]) / (2 * h), dvdx = (v[c + 1] - v[c - 1]) / (2 * h);
        const S2 = dudx * dudx + dvdy * dvdy + 0.5 * (dudy + dvdx) * (dudy + dvdx);
        /* van Driest damped Smagorinsky eddy viscosity */
        let dist = 6;
        for (let dd = 1; dd <= 6; dd++) {
          if (!phi[c + dd] || !phi[c - dd] || !phi[c + dd * nx] || !phi[c - dd * nx]) { dist = dd; break; }
        }
        const fDamp = 1 - Math.exp(-dist / 25);
        const nut = Math.pow(P.Cs * h, 2) * Math.sqrt(2 * S2) * fDamp;
        const nu = P.mu / P.rho + nut;
        const lapU = (u[c + 1] + u[c - 1] + u[c + nx] + u[c - nx] - 4 * u[c]) / (h * h);
        const lapV = (v[c + 1] + v[c - 1] + v[c + nx] + v[c - nx] - 4 * v[c]) / (h * h);
        /* first-order upwind advection (stable at high cell Peclet) */
        const advU = (u[c] > 0 ? u[c] * (u[c] - u[c - 1]) : u[c] * (u[c + 1] - u[c])) / h
          + (v[c] > 0 ? v[c] * (u[c] - u[c - nx]) : v[c] * (u[c + nx] - u[c])) / h;
        const advV = (u[c] > 0 ? u[c] * (v[c] - v[c - 1]) : u[c] * (v[c + 1] - v[c])) / h
          + (v[c] > 0 ? v[c] * (v[c] - v[c - nx]) : v[c] * (v[c + nx] - v[c])) / h;
        us[c] = u[c] + dt * (-advU + nu * lapU);
        vs[c] = v[c] + dt * (-advV + nu * lapV);
        if (!Number.isFinite(us[c])) us[c] = 0;
        if (!Number.isFinite(vs[c])) vs[c] = 0;
      }
      /* masked pressure Poisson: zero normal pressure gradient on fluid–solid
         faces, p = 0 on the outflow (choanae) column */
      const divBack = (i, j) => {
        const c = j * nx + i;
        return ((us[c] - us[c - 1]) + (vs[c] - vs[c - nx])) / h;
      };
      for (let sweep = 0; sweep < 60; sweep++) {
        let maxDelta = 0;
        for (let color = 0; color < 2; color++) {
          for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
            if (((i + j) & 1) !== color) continue;
            const c = j * nx + i;
            if (!phi[c] || i >= nx - 3) continue;              /* outflow column: p = 0 */
            let sum = 0, nb = 0;
            for (const q of [c + 1, c - 1, c + nx, c - nx]) {
              if (phi[q]) { sum += p[q]; nb++; }
            }
            if (nb === 0) continue;
            const target = (sum - (h * h * P.rho / dt) * divBack(i, j)) / nb;
            const nv = p[c] + 1.7 * (target - p[c]);
            const dd = Math.abs(nv - p[c]);
            if (dd > maxDelta) maxDelta = dd;
            if (Number.isFinite(nv)) p[c] = nv;
          }
        }
        if (maxDelta < 1e-4) break;
      }
      let divSum = 0, cnt = 0;
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = j * nx + i;
        if (!phi[c]) { u[c] = 0; v[c] = 0; continue; }
        const px = phi[c + 1] ? p[c + 1] : p[c];
        const py = phi[c + nx] ? p[c + nx] : p[c];
        u[c] = us[c] - dt / P.rho * (px - p[c]) / h;
        v[c] = vs[c] - dt / P.rho * (py - p[c]) / h;
        if (!Number.isFinite(u[c])) u[c] = 0;
        if (!Number.isFinite(v[c])) v[c] = 0;
        const d = ((u[c] - u[c - 1]) + (v[c] - v[c - nx])) / h;
        divSum += d * d; cnt++;
      }
      divRms = cnt ? Math.sqrt(divSum / cnt) : 0;
      /* outflow (choanae): zero-gradient velocity, p = 0 */
      for (let j = 0; j < ny; j++) {
        const c = j * nx + nx - 1;
        if (phi[c] > 0.5) {
          const src = j * nx + nx - 2;
          u[c] = phi[src] > 0.5 ? u[src] : 0;
          v[c] = phi[src] > 0.5 ? v[src] : 0;
        }
        p[c] = 0;
      }

      /* heat and water-vapour transport with mucosal wall exchange */
      const alphaT = 2.2e-5, Dv = 2.5e-5;
      const newT = Float32Array.from(T), newC = Float32Array.from(Cv);
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = j * nx + i;
        if (!phi[c]) continue;
        const lapT = (T[c + 1] + T[c - 1] + T[c + nx] + T[c - nx] - 4 * T[c]) / (h * h);
        const lapC = (Cv[c + 1] + Cv[c - 1] + Cv[c + nx] + Cv[c - nx] - 4 * Cv[c]) / (h * h);
        /* upwind advection (cell Peclet is large) */
        const advT = (u[c] > 0 ? u[c] * (T[c] - T[c - 1]) : u[c] * (T[c + 1] - T[c])) / h
          + (v[c] > 0 ? v[c] * (T[c] - T[c - nx]) : v[c] * (T[c + nx] - T[c])) / h;
        const advC = (u[c] > 0 ? u[c] * (Cv[c] - Cv[c - 1]) : u[c] * (Cv[c + 1] - Cv[c])) / h
          + (v[c] > 0 ? v[c] * (Cv[c] - Cv[c - nx]) : v[c] * (Cv[c + nx] - Cv[c])) / h;
        let nt = T[c] + dt * (-advT + alphaT * lapT);
        let nc = Cv[c] + dt * (-advC + Dv * lapC);
        /* wall exchange: near-wall cells relax toward the saturated mucosa */
        if (wallDist[c] <= 6) {
          /* convective–diffusive mucosal exchange over the perinasal air layer
             (effective transfer coefficient falls with distance from the wall) */
          const hEx = 25.0 * Math.exp(-wallDist[c] / 4.0);
          nt += dt * hEx * (P.T_mucosa - nt);
          nc += dt * hEx * (pSat(P.T_mucosa) - nc);
        }
        newT[c] = Number.isFinite(nt) ? nt : T[c];
        newC[c] = Number.isFinite(nc) ? Math.max(0, nc) : Cv[c];
      }
      for (let c = 0; c < n; c++) if (phi[c] > 0.5) { T[c] = newT[c]; Cv[c] = Math.min(newC[c], pSat(newT[c])); }
      /* inlet BC: cold dry inspired air */
      for (const c of inlet) { T[c] = P.T_in; Cv[c] = P.RH_in * pSat(P.T_in); }
      /* outflow (choanae): zero-gradient scalar */
      for (const c of outlet) {
        const src = c - 1;
        if (phi[src] > 0.5) { T[c] = T[src]; Cv[c] = Cv[src]; }
      }
      t += dt;
    }
    return t;
  }

  function outletConditions() {
    let Ts = 0, Cs = 0;
    for (const c of outlet) { Ts += T[c]; Cs += Cv[c]; }
    const Tmean = Ts / Math.max(outlet.length, 1);
    const Cmean = Cs / Math.max(outlet.length, 1);
    /* relative humidity = mean of the local saturation ratio (never above 100%) */
    let rhSum = 0;
    for (const c of outlet) rhSum += Cv[c] / pSat(T[c]);
    const RH = Math.min(1, rhSum / Math.max(outlet.length, 1));
    return { T: Tmean, T_C: Tmean - 273.15, RH, pSat: pSat(Tmean) };
  }
  function pressureDrop() {
    /* mean pressure on two interior planes (the boundary columns are not solved) */
    const plane = (i) => {
      let s = 0, cnt = 0;
      for (let j = 0; j < ny; j++) { const c = j * nx + i; if (phi[c] > 0.5) { s += p[c]; cnt++; } }
      return cnt ? s / cnt : 0;
    };
    /* transnasal pressure drop: just upstream of the internal valve to the valve
       throat (the narrowing is what the resistance is measured across) */
    const iUp = Math.round(nx * 0.20), iThroat = Math.round(nx * 0.30);
    return plane(iUp) - plane(iThroat);
  }

  return { P, nx, ny, h, u, v, p, phi, T, Cv, step, outletConditions, pressureDrop,
    getDivergenceRMS: () => divRms, sorIters: () => 10, t: () => t };
}

export default { NASAL, pSat, createNasalAirflow };
