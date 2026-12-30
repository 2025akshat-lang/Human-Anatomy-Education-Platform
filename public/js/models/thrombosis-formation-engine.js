/* Human Atlas — computational thrombosis formation (educational only).

   2D stenotic/injured vessel channel (160 x 64, rho = 1060, mu = 3.5e-3)
   coupling blood flow, platelet adhesion/aggregation and porous thrombus growth
   (Leiderman–Fogelson framework):
     • mobile resting P_m, activated mobile P_a and bound P_b platelets,
       agonists ADP / TXA2
     • Brinkman momentum sink inside the growing thrombus
           alpha_B(theta_T) = C_K theta_T^2 / max((1 - theta_T)^3, 1e-4)
       (Carman–Kozeny), which diverts flow around the clot and raises the
       shear rate along the clot crown
     • shear-induced platelet activation and a detachment threshold tau_detach
   Units: m, s, Pa, mol/m^3 (concentrations arbitrary normalised).
 */

export const THROMBUS = {
  nx: 160, ny: 64, dx: 5.0e-5,        // m (50 um cells)
  rho: 1060, mu: 3.5e-3,
  dt: 1e-4,                            // s
  Uin: 0.05,                           // m/s mean inlet velocity
  P_max: 1.0,                          // bound-platelet capacity
  C_K: 1.0e5,                          // Carman–Kozeny coefficient
  k_adh: 2.0, k_act: 0.2, k_agg: 0.5,
  k_shear: 0.002,                      // shear-induced activation rate
  tau_detach: 4.0,                     // Pa detachment threshold
  injury: 1.0,                         // 0..1 injury strength on the bottom wall patch
};

export function createThrombosis(opts = {}) {
  const P = Object.assign({}, THROMBUS, opts);
  const nx = P.nx, ny = P.ny, h = P.dx, n = nx * ny;
  const u = new Float32Array(n), v = new Float32Array(n), p = new Float32Array(n);
  const us = new Float32Array(n), vs = new Float32Array(n);
  const phi = new Float32Array(n);
  const Pm = new Float32Array(n).fill(1.0), Pa = new Float32Array(n), Pb = new Float32Array(n);
  const ADP = new Float32Array(n), thetaT = new Float32Array(n), injury = new Float32Array(n);
  const shear = new Float32Array(n);

  const yc = Math.round(ny / 2);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = j * nx + i;
    /* channel with a mild stenosis upstream of the injury */
    const half = 14 - 5 * Math.exp(-Math.pow((i - nx * 0.4) / (nx * 0.06), 2));
    phi[c] = Math.abs(j - yc) <= half ? 1 : 0;
  }
  /* injury patch on the bottom wall: the wall cell immediately below the lumen */
  for (let i = Math.round(nx * 0.42); i < Math.round(nx * 0.60); i++) {
    for (let j = yc - 1; j >= 0; j--) {
      const c = j * nx + i;
      if (!phi[c]) { injury[c] = P.injury; break; }
    }
  }
  const inlet = [];
  for (let j = 0; j < ny; j++) { const c = j * nx; if (phi[c] > 0.5) inlet.push(c); }

  let t = 0, divRms = 0;

  function step(nSteps = 1) {
    const dt = P.dt;
    for (let q = 0; q < nSteps; q++) {
      for (const c of inlet) { u[c] = P.Uin; v[c] = 0; }
      /* tentative velocity: advection + diffusion + Brinkman thrombus sink */
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = j * nx + i;
        if (!phi[c]) { us[c] = 0; vs[c] = 0; continue; }
        const nu = P.mu / P.rho;
        const lapU = (u[c + 1] + u[c - 1] + u[c + nx] + u[c - nx] - 4 * u[c]) / (h * h);
        const lapV = (v[c + 1] + v[c - 1] + v[c + nx] + v[c - nx] - 4 * v[c]) / (h * h);
        const dudx = (u[c + 1] - u[c - 1]) / (2 * h), dudy = (u[c + nx] - u[c - nx]) / (2 * h);
        const dvdx = (v[c + 1] - v[c - 1]) / (2 * h), dvdy = (v[c + nx] - v[c - nx]) / (2 * h);
        const th = thetaT[c];
        const alphaB = P.C_K * th * th / Math.max(Math.pow(1 - th, 3), 1e-4);
        /* Brinkman sink treated implicitly so the strong clot drag stays stable */
        const damp = 1 + dt * alphaB;
        let un = (u[c] + dt * (-(u[c] * dudx + v[c] * dudy) + nu * lapU)) / damp;
        let vn = (v[c] + dt * (-(u[c] * dvdx + v[c] * dvdy) + nu * lapV)) / damp;
        if (!Number.isFinite(un)) un = 0;
        if (!Number.isFinite(vn)) vn = 0;
        us[c] = un; vs[c] = vn;
        /* shear rate magnitude */
        shear[c] = Math.sqrt(2 * (dudx * dudx + dvdy * dvdy + 0.5 * Math.pow(dudy + dvdx, 2)));
      }
      /* pressure Poisson (Red–Black SOR) */
      for (let sweep = 0; sweep < 14; sweep++) {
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
      let divSum = 0, cnt = 0;
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = j * nx + i;
        if (!phi[c]) { u[c] = 0; v[c] = 0; continue; }
        u[c] = us[c] - dt / P.rho * (p[c + 1] - p[c - 1]) / (2 * h);
        v[c] = vs[c] - dt / P.rho * (p[c + nx] - p[c - nx]) / (2 * h);
        if (!Number.isFinite(u[c])) u[c] = 0;
        if (!Number.isFinite(v[c])) v[c] = 0;
        const d = (u[c + 1] - u[c - 1] + v[c + nx] - v[c - nx]) / (2 * h);
        divSum += d * d; cnt++;
      }
      divRms = cnt ? Math.sqrt(divSum / cnt) : 0;

      /* platelet adhesion / activation / aggregation + agonist release */
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const c = j * nx + i;
        if (!phi[c]) continue;
        const wall = !phi[c - 1] || !phi[c + 1] || !phi[c - nx] || !phi[c + nx];
        const inj = injury[c - 1] + injury[c + 1] + injury[c - nx] + injury[c + nx];
        /* shear-induced activation (von Willebrand unfolding above a shear threshold) */
        const act = P.k_shear * Math.max(0, shear[c] - 50) * Pm[c] + P.k_act * ADP[c] * Pm[c];
        /* adhesion to the injured wall and aggregation onto bound platelets */
        const adh = wall && inj > 0 ? P.k_adh * inj * Pm[c] : 0;
        const agg = P.k_agg * Pa[c] * Pb[c];
        const bound = adh + agg;
        Pm[c] = Math.max(0, Pm[c] - dt * (act + bound));
        Pa[c] = Math.max(0, Pa[c] + dt * (act - agg));
        Pb[c] = Math.max(0, Math.min(P.P_max, Pb[c] + dt * bound - dt * 0.01 * Pb[c]));
        ADP[c] = Math.max(0, ADP[c] + dt * (0.5 * Pb[c] - 0.1 * ADP[c]));
        thetaT[c] = Math.min(0.9, Pb[c] / P.P_max);
      }
      t += dt;
    }
    return t;
  }

  function meanVelocityInClot() {
    let s = 0, cnt = 0;
    for (let c = 0; c < n; c++) if (thetaT[c] > 0.2) { s += Math.hypot(u[c], v[c]); cnt++; }
    return cnt ? s / cnt : 0;
  }
  function maxBound() { let m = 0; for (let c = 0; c < n; c++) if (Pb[c] > m) m = Pb[c]; return m; }
  function clotArea() { let c2 = 0; for (let c = 0; c < n; c++) if (thetaT[c] > 0.2) c2++; return c2; }
  function planeFlux(i) {
    let Q = 0;
    for (let j = 0; j < ny; j++) { const c = j * nx + i; if (phi[c] > 0.5) Q += u[c] * h; }
    return Q;
  }

  return { P, nx, ny, h, u, v, p, phi, Pm, Pa, Pb, ADP, thetaT, injury, shear, step,
    meanVelocityInClot, maxBound, clotArea, planeFlux,
    getDivergenceRMS: () => divRms, t: () => t };
}

export default { THROMBUS, createThrombosis };
