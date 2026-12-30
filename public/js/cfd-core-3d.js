/* Human Atlas — shared 3D incompressible Navier–Stokes immersed-boundary core
   (educational only; used by all five vascular CFD engines).

   Chorin fractional-step projection on a collocated grid:
     1. shear-rate magnitude  gamma_dot = sqrt(2 S_ij S_ij)  and local
        Carreau–Yasuda apparent viscosity
     2. upwind advection + variable-viscosity diffusion + Brinkman immersed-
        boundary forcing  -((1 - phi_fluid) / eta_ib) * u
     3. pressure Poisson  laplacian(p) = (rho / dt) div(u*)  by Red–Black SOR
        (omega = 1.7, tol = 1e-4), then projection  u = u* - (dt / rho) grad(p)
     4. per-outlet 3-element Windkessel (R_p, C, R_d) driven by the live
        integrated boundary flux  Q_out = sum(u . n) dA
     5. wall shear stress accumulation into TAWSS / OSI / RRT arrays
   SI units: m, s, Pa, kg/m^3, Pa·s.  2D mode is nz = 1.
 */

export const RHEO = {
  rho: 1060, mu_inf: 0.00345, mu_0: 0.056, lambda: 3.313, n: 0.3568, a: 2.0,
};

export function carreauYasuda(gammaDot, R = RHEO) {
  const g = Math.max(Math.abs(gammaDot), 1e-6);
  const t = Math.pow(1 + Math.pow(R.lambda * g, R.a), (R.n - 1) / R.a);
  const mu = R.mu_inf + (R.mu_0 - R.mu_inf) * t;
  return Number.isFinite(mu) ? Math.max(R.mu_inf, mu) : R.mu_inf;
}

export function createCFD3D(opts = {}) {
  const nx = opts.nx ?? 48, ny = opts.ny ?? 48, nz = opts.nz ?? 36;
  const dx = opts.dx ?? 5e-4;
  const rho = opts.rho ?? RHEO.rho;
  const rheo = Object.assign({}, RHEO, opts.rheo || {}, { rho });
  const newtonian = opts.newtonian ?? false;          // Stokes / constant-viscosity mode
  const muConst = opts.mu ?? rheo.mu_inf;
  const etaIB = opts.etaIB ?? 1e-6;                   // Brinkman immersed-boundary time scale (s)
  const sorOmega = opts.sorOmega ?? 1.7;
  const sorMaxIter = opts.sorMaxIter ?? 12;
  const sorTol = opts.sorTol ?? 1e-4;

  const n = nx * ny * nz;
  const u = new Float32Array(n), v = new Float32Array(n), w = new Float32Array(n);
  const p = new Float32Array(n);
  const us = new Float32Array(n), vs = new Float32Array(n), ws = new Float32Array(n);
  const phi = new Float32Array(n);                    // 1 = fluid lumen, 0 = solid wall
  const mu = new Float32Array(n).fill(muConst);
  const wssSum = new Float32Array(n), wssMag = new Float32Array(n);
  const tawss = new Float32Array(n), osi = new Float32Array(n), rrt = new Float32Array(n);

  const idx = (i, j, k) => (k * ny + j) * nx + i;
  const twoD = nz === 1;

  /* ---------------- boundaries: inlets and Windkessel outlets ------------- */
  const inlets = [];      // {cells:[idx], dir:[dx,dy,dz], profile: Float32Array}
  const outlets = [];     // {cells, dir, area, R_p, C, R_d, Pwk, Pout, Q, Qprev}

  function setLumen(fn) {
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const val = fn(i, j, k);
      phi[idx(i, j, k)] = val > 0.5 ? 1 : 0;
    }
  }

  /* a cylindrical tube segment (voxelised) from A to B with radius r (in cells) */
  function addTube(ax, ay, az, bx, by, bz, r) {
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay, bz - az) * 2) + 1;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t, cz = az + (bz - az) * t;
      const i0 = Math.floor(cx - r), i1 = Math.ceil(cx + r);
      const j0 = Math.floor(cy - r), j1 = Math.ceil(cy + r);
      const k0 = Math.floor(cz - r), k1 = Math.ceil(cz + r);
      for (let k = Math.max(0, k0); k <= Math.min(nz - 1, k1); k++)
        for (let j = Math.max(0, j0); j <= Math.min(ny - 1, j1); j++)
          for (let i = Math.max(0, i0); i <= Math.min(nx - 1, i1); i++) {
            if (Math.hypot(i - cx, j - cy, k - cz) <= r) phi[idx(i, j, k)] = 1;
          }
    }
  }

  function addInlet(cells, dir, profile) {
    inlets.push({ cells, dir, profile });
  }

  /* pressure-driven boundary: cells held at a prescribed pressure pFn(t) with a
     zero-gradient velocity (used for the pressure-driven aortic-root inlet) */
  const pressureBCs = [];
  function addPressureBoundary(cells, pFn) {
    pressureBCs.push({ cells, pFn });
    return pressureBCs[pressureBCs.length - 1];
  }

  function addOutlet(cells, dir, opts2 = {}) {
    const R_p = opts2.R_p ?? 1.0e6, C = opts2.C ?? 1e-8, R_d = opts2.R_d ?? 1.0e6;
    outlets.push({ cells, dir, area: cells.length * dx * dx, R_p, C, R_d,
      Pwk: opts2.P0 ?? 0, Pout: opts2.P0 ?? 0, Q: 0, Qprev: 0 });
  }

  /* ---------------- derived fields ---------------- */
  let divRms = 0, sorIters = 0, maxSpeed = 0, t = 0;

  function computeViscosity() {
    if (newtonian) { mu.fill(muConst); return; }
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = idx(i, j, k);
      if (phi[c] < 0.5) { mu[c] = rheo.mu_inf; continue; }
      const im = idx(Math.max(0, i - 1), j, k), ip = idx(Math.min(nx - 1, i + 1), j, k);
      const jm = idx(i, Math.max(0, j - 1), k), jp = idx(i, Math.min(ny - 1, j + 1), k);
      const km = idx(i, j, Math.max(0, k - 1)), kp = idx(i, j, Math.min(nz - 1, k + 1));
      const dudx = (u[ip] - u[im]) / (2 * dx), dvdy = (v[jp] - v[jm]) / (2 * dx), dwdz = (w[kp] - w[km]) / (2 * dx);
      const dudy = (u[jp] - u[jm]) / (2 * dx), dvdx = (v[ip] - v[im]) / (2 * dx);
      const dudz = (u[kp] - u[km]) / (2 * dx), dwdx = (w[ip] - w[im]) / (2 * dx);
      const dvdz = (v[kp] - v[km]) / (2 * dx), dwdy = (w[jp] - w[jm]) / (2 * dx);
      const s2 = dudx * dudx + dvdy * dvdy + dwdz * dwdz
        + 0.5 * ((dudy + dvdx) ** 2 + (dudz + dwdx) ** 2 + (dvdz + dwdy) ** 2);
      const gamma = Math.sqrt(2 * s2);
      mu[c] = carreauYasuda(gamma, rheo);
    }
  }

  function step(dtRequested) {
    /* CFL guard: dt <= 0.35 dx / max(|u|) */
    let vmax = 1e-6;
    for (let c = 0; c < n; c += 7) {
      const sp = Math.abs(u[c]) + Math.abs(v[c]) + Math.abs(w[c]);
      if (sp > vmax) vmax = sp;
    }
    maxSpeed = vmax;
    /* CFL guard plus the explicit viscous-diffusion stability limit */
    let muMax = rheo.mu_inf;
    if (newtonian) muMax = muConst;
    else { muMax = rheo.mu_0; }
    const dtVisc = 0.2 * dx * dx * rho / Math.max(muMax, 1e-9);
    const dt = Math.min(dtRequested ?? 1e-4, 0.35 * dx / Math.max(vmax, 1e-6), dtVisc);

    computeViscosity();

    /* inlets: prescribed velocity profile */
    for (const inl of inlets) {
      const [dxx, dyy, dzz] = inl.dir;
      for (let q = 0; q < inl.cells.length; q++) {
        const c = inl.cells[q];
        const amp = inl.profile ? inl.profile[q] : 1;
        u[c] = dxx * amp; v[c] = dyy * amp; w[c] = dzz * amp;
      }
    }

    /* 1. tentative velocity: upwind advection + variable-viscosity diffusion
          + Brinkman immersed-boundary forcing */
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = idx(i, j, k);
      const im = idx(Math.max(0, i - 1), j, k), ip = idx(Math.min(nx - 1, i + 1), j, k);
      const jm = idx(i, Math.max(0, j - 1), k), jp = idx(i, Math.min(ny - 1, j + 1), k);
      const km = twoD ? c : idx(i, j, Math.max(0, k - 1)), kp = twoD ? c : idx(i, j, Math.min(nz - 1, k + 1));

      const uu = u[c], vv = v[c], ww = w[c];
      /* upwind advection */
      const du = uu > 0 ? uu * (uu - u[im]) / dx : uu * (u[ip] - uu) / dx;
      const dv = vv > 0 ? vv * (uu - u[jm]) / dx : vv * (u[jp] - uu) / dx;
      const dw = ww > 0 ? ww * (uu - u[km]) / dx : ww * (u[kp] - uu) / dx;
      const duv = uu > 0 ? uu * (vv - v[im]) / dx : uu * (v[ip] - vv) / dx;
      const dvv = vv > 0 ? vv * (vv - v[jm]) / dx : vv * (v[jp] - vv) / dx;
      const dwv = ww > 0 ? ww * (vv - v[km]) / dx : ww * (v[kp] - vv) / dx;
      const duw = uu > 0 ? uu * (ww - w[im]) / dx : uu * (w[ip] - ww) / dx;
      const dvw = vv > 0 ? vv * (ww - w[jm]) / dx : vv * (w[jp] - ww) / dx;
      const dww = ww > 0 ? ww * (ww - w[km]) / dx : ww * (w[kp] - ww) / dx;

      /* variable-viscosity diffusion (face-averaged mu) */
      const muE = 0.5 * (mu[c] + mu[ip]), muW = 0.5 * (mu[c] + mu[im]);
      const muN = 0.5 * (mu[c] + mu[jp]), muS = 0.5 * (mu[c] + mu[jm]);
      const muT = twoD ? mu[c] : 0.5 * (mu[c] + mu[kp]), muB = twoD ? mu[c] : 0.5 * (mu[c] + mu[km]);
      const diffU = (muE * (u[ip] - uu) - muW * (uu - u[im]) + muN * (u[jp] - uu) - muS * (uu - u[jm])
        + (twoD ? 0 : muT * (u[kp] - uu) - muB * (uu - u[km]))) / (dx * dx);
      const diffV = (muE * (v[ip] - vv) - muW * (vv - v[im]) + muN * (v[jp] - vv) - muS * (vv - v[jm])
        + (twoD ? 0 : muT * (v[kp] - vv) - muB * (vv - v[km]))) / (dx * dx);
      const diffW = (muE * (w[ip] - ww) - muW * (ww - w[im]) + muN * (w[jp] - ww) - muS * (ww - w[jm])
        + (twoD ? 0 : muT * (w[kp] - ww) - muB * (ww - w[km]))) / (dx * dx);

      /* Brinkman immersed-boundary forcing, treated implicitly:
         u <- u / (1 + dt (1 - phi) / eta_ib) */
      const damp = 1 + dt * (1 - phi[c]) / etaIB;

      let un = (uu + dt * (-(du + dv + dw) + diffU / rho)) / damp;
      let vn = (vv + dt * (-(duv + dvv + dwv) + diffV / rho)) / damp;
      let wn = (ww + dt * (-(duw + dvw + dww) + diffW / rho)) / damp;
      if (!Number.isFinite(un)) un = 0;
      if (!Number.isFinite(vn)) vn = 0;
      if (!Number.isFinite(wn)) wn = 0;
      us[c] = un; vs[c] = vn; ws[c] = wn;
    }

    /* 2–3. pressure Poisson + projection, repeated (projectionPasses) so the
       collocated central-difference divergence is driven down */
    const outletCells = new Set();
    for (const o of outlets) for (const c of o.cells) outletCells.add(c);
    for (const bc of pressureBCs) for (const c of bc.cells) outletCells.add(c);

    const divOf = (i, j, k) => {
      const c = idx(i, j, k);
      const im = idx(Math.max(0, i - 1), j, k), ip = idx(Math.min(nx - 1, i + 1), j, k);
      const jm = idx(i, Math.max(0, j - 1), k), jp = idx(i, Math.min(ny - 1, j + 1), k);
      const km = twoD ? c : idx(i, j, Math.max(0, k - 1)), kp = twoD ? c : idx(i, j, Math.min(nz - 1, k + 1));
      return ((us[c] - us[im]) + (vs[c] - vs[jm]) + (twoD ? 0 : ws[c] - ws[km])) / dx;
    };

    const passes = opts.projectionPasses ?? 1;
    sorIters = 0;
    for (let pass = 0; pass < passes; pass++) {
      for (let it = 0; it < sorMaxIter; it++) {
        sorIters++;
        let maxDelta = 0;
        for (let color = 0; color < 2; color++) {
          for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            if (((i + j + k) & 1) !== color) continue;
            const c = idx(i, j, k);
            if (outletCells.has(c)) continue;
            const im = idx(Math.max(0, i - 1), j, k), ip = idx(Math.min(nx - 1, i + 1), j, k);
            const jm = idx(i, Math.max(0, j - 1), k), jp = idx(i, Math.min(ny - 1, j + 1), k);
            const km = twoD ? c : idx(i, j, Math.max(0, k - 1)), kp = twoD ? c : idx(i, j, Math.min(nz - 1, k + 1));
            const nb = twoD ? 4 : 6;
            const sum = p[ip] + p[im] + p[jp] + p[jm] + (twoD ? 0 : p[kp] + p[km]);
            const target = (sum - (dx * dx * rho / dt) * divOf(i, j, k)) / nb;
            const nv = p[c] + sorOmega * (target - p[c]);
            const d = Math.abs(nv - p[c]);
            if (d > maxDelta) maxDelta = d;
            if (Number.isFinite(nv)) p[c] = nv;
          }
        }
        if (maxDelta < sorTol) break;
      }

      /* prescribed pressure on the pressure-boundary cells */
      for (const bc of pressureBCs) {
        const pv = bc.pFn(t);
        for (const c of bc.cells) p[c] = pv;
      }
      let divSum = 0, cnt = 0;
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const c = idx(i, j, k);
        const im = idx(Math.max(0, i - 1), j, k), ip = idx(Math.min(nx - 1, i + 1), j, k);
        const jm = idx(i, Math.max(0, j - 1), k), jp = idx(i, Math.min(ny - 1, j + 1), k);
        const km = twoD ? c : idx(i, j, Math.max(0, k - 1)), kp = twoD ? c : idx(i, j, Math.min(nz - 1, k + 1));
        const dampP = 1 + dt * (1 - phi[c]) / etaIB;
        /* zero pressure gradient against a solid neighbour (the forward neighbour
           may be solid, e.g. just downstream of an outlet plane) */
        const pxF = phi[ip] > 0.5 ? p[ip] : p[c];
        const pyF = phi[jp] > 0.5 ? p[jp] : p[c];
        const pzF = twoD ? p[c] : (phi[kp] > 0.5 ? p[kp] : p[c]);
        let un = (us[c] - (dt / rho) * (pxF - p[c]) / dx) / dampP;
        let vn = (vs[c] - (dt / rho) * (pyF - p[c]) / dx) / dampP;
        let wn = twoD ? 0 : (ws[c] - (dt / rho) * (pzF - p[c]) / dx) / dampP;
        if (!Number.isFinite(un)) un = 0;
        if (!Number.isFinite(vn)) vn = 0;
        if (!Number.isFinite(wn)) wn = 0;
        u[c] = un; v[c] = vn; w[c] = wn;
        const d = (un - us[im] + vn - vs[jm]) * 0;    /* placeholder, recomputed below */
        divSum += 0; cnt++;
      }
      /* recompute the residual divergence of the corrected field for the next pass */
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const c = idx(i, j, k);
        us[c] = u[c]; vs[c] = v[c]; ws[c] = w[c];
      }
    }

    /* final divergence RMS of the projected field */
    {
      let divSum = 0, cnt = 0;
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const c = idx(i, j, k);
        if (phi[c] < 0.5) continue;
        const im = idx(Math.max(0, i - 1), j, k), ip = idx(Math.min(nx - 1, i + 1), j, k);
        const jm = idx(i, Math.max(0, j - 1), k), jp = idx(i, Math.min(ny - 1, j + 1), k);
        const km = twoD ? c : idx(i, j, Math.max(0, k - 1)), kp = twoD ? c : idx(i, j, Math.min(nz - 1, k + 1));
        const d = ((u[c] - u[im]) + (v[c] - v[jm]) + (twoD ? 0 : w[c] - w[km])) / dx;
        divSum += d * d; cnt++;
      }
      divRms = cnt ? Math.sqrt(divSum / cnt) : 0;
    }

    /* 4. Windkessel outlets: live boundary flux -> outlet pressure */
    for (const o of outlets) {
      let Q = 0;
      for (const c of o.cells) Q += (u[c] * o.dir[0] + v[c] * o.dir[1] + w[c] * o.dir[2]) * dx * dx;
      o.Qprev = o.Q; o.Q = Q;
      const dQdt = (o.Q - o.Qprev) / dt;
      o.Pwk += dt * (Q * (o.R_p + o.R_d) + o.R_p * o.R_d * o.C * dQdt - o.Pwk) / Math.max(o.R_p * o.C, 1e-12);
      if (!Number.isFinite(o.Pwk)) o.Pwk = 0;
      o.Pout = o.Pwk + o.R_p * Q;
      for (const c of o.cells) p[c] = o.Pout;      // Dirichlet pressure at the outlet plane
    }

    /* 5. wall shear stress accumulation on wall-adjacent fluid cells */
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = idx(i, j, k);
      if (phi[c] < 0.5) continue;
      const im = idx(Math.max(0, i - 1), j, k), ip = idx(Math.min(nx - 1, i + 1), j, k);
      const jm = idx(i, Math.max(0, j - 1), k), jp = idx(i, Math.min(ny - 1, j + 1), k);
      const km = twoD ? c : idx(i, j, Math.max(0, k - 1)), kp = twoD ? c : idx(i, j, Math.min(nz - 1, k + 1));
      const wall = phi[ip] < 0.5 || phi[im] < 0.5 || phi[jp] < 0.5 || phi[jm] < 0.5
        || (!twoD && (phi[kp] < 0.5 || phi[km] < 0.5));
      if (!wall) continue;
      const tx = mu[c] * u[c] / dx, ty = mu[c] * v[c] / dx, tz = mu[c] * w[c] / dx;
      const mag = Math.hypot(tx, ty, tz);
      wssSum[c] += mag * dt;
      wssMag[c] += mag * dt;
      /* store the signed vector for OSI via a second accumulation in tawss/osi arrays */
      tawss[c] += tx * dt; osi[c] += ty * dt; rrt[c] += tz * dt;
    }

    t += dt;
    return dt;
  }

  /* ---------------- diagnostics ---------------- */
  function getDivergenceRMS() { return divRms; }
  function getMaxSpeed() { return maxSpeed; }

  /* plane-integrated volumetric flux (m^3/s) through an axis-aligned plane */
  function planeFlux(axis, index, comp = axis) {
    let Q = 0;
    if (axis === 0) {
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
        const c = idx(index, j, k);
        if (phi[c] < 0.5) continue;
        Q += (comp === 0 ? u[c] : comp === 1 ? v[c] : w[c]) * dx * dx;
      }
    } else if (axis === 1) {
      for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
        const c = idx(i, index, k);
        if (phi[c] < 0.5) continue;
        Q += (comp === 0 ? u[c] : comp === 1 ? v[c] : w[c]) * dx * dx;
      }
    } else {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const c = idx(i, j, index);
        if (phi[c] < 0.5) continue;
        Q += (comp === 0 ? u[c] : comp === 1 ? v[c] : w[c]) * dx * dx;
      }
    }
    return Q;
  }

  /* finalise TAWSS / OSI / RRT from the accumulated wall shear */
  function finalizeWSS(cycles = 1) {
    for (let c = 0; c < n; c++) {
      if (phi[c] < 0.5 || wssMag[c] <= 0) { tawss[c] = 0; osi[c] = 0; rrt[c] = 0; continue; }
      const meanMag = wssMag[c] / cycles;
      const vx = tawss[c], vy = osi[c], vz = rrt[c];
      const vmag = Math.hypot(vx, vy, vz);
      const o = 0.5 * (1 - vmag / (wssMag[c] + 1e-18));
      tawss[c] = meanMag;
      osi[c] = Math.max(0, Math.min(0.5, o));
      rrt[c] = 1 / (Math.max(1e-12, (1 - 2 * osi[c]) * meanMag));
    }
    return { tawss, osi, rrt };
  }

  function resetWSS() { wssSum.fill(0); wssMag.fill(0); tawss.fill(0); osi.fill(0); rrt.fill(0); }

  return { nx, ny, nz, dx, twoD, u, v, w, p, phi, mu, tawss, osi, rrt,
    idx, setLumen, addTube, addInlet, addOutlet, addPressureBoundary, outlets, inlets,
    step, getDivergenceRMS, getMaxSpeed, planeFlux, finalizeWSS, resetWSS,
    get sorIters() { return sorIters; }, get t() { return t; },
    RHEO: rheo };
}

export default { RHEO, carreauYasuda, createCFD3D };
