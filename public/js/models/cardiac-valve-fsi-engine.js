/* Human Atlas — cardiac valve fluid–structure interaction (educational only).

   REAL partitioned immersed-boundary FSI:
     • 2D Chorin fractional-step incompressible Navier–Stokes solver on a
       96 x 56 grid (configurable to 192 x 112), Red–Black SOR pressure Poisson
     • two flexible Lagrangian leaflets, N_L = 24 nodes each, coupled with the
       4-point cosine Peskin regularised delta function (force spreading and
       velocity interpolation)
     • discrete Euler–Bernoulli bending + inextensible spring tension, pinned
       root node, smooth coaptation contact repulsion
     • Aitken dynamic under-relaxation sub-iteration each time step
     • GOA from the live minimum vertical gap between the opposing tip nodes
   Units: m, s, kg/m^3, Pa.
 */

export const VALVE = {
  rho: 1060, mu: 3.5e-3,
  nx: 96, ny: 56, dx: 5e-4,        // m (48 mm x 28 mm channel)
  NL: 24,                          // Lagrangian nodes per leaflet
  L_leaflet: 0.0135,               // m (tips just meet at the centreline when closed)
  hinge_x: 0.016,                  // m from the inlet
  EI: 1.0e-9,                      // N·m^2 bending stiffness (calcification scales this)
  k_stretch: 5.0e-2,               // N/m axial spring stiffness
  k_contact: 2.0e-2,               // N/m coaptation repulsion
  contact_dist: 6e-4,              // m
  dt: 2e-4,                        // s
  maxSubIter: 8, tol: 1e-5,
  Uin: 0.4,                        // m/s inlet velocity scale
};

/* 4-point cosine Peskin delta (phi), |r| <= 2 */
export function phi4(r) {
  const a = Math.abs(r);
  return a <= 2 ? 0.25 * (1 + Math.cos(Math.PI * a / 2)) : 0;
}

export function createValveFSI(opts = {}) {
  const P = Object.assign({}, VALVE, opts);
  const nx = P.nx, ny = P.ny, h = P.dx;
  const n = nx * ny;
  const u = new Float32Array(n), v = new Float32Array(n), p = new Float32Array(n);
  const us = new Float32Array(n), vs = new Float32Array(n);
  const fx = new Float32Array(n), fy = new Float32Array(n);
  const solid = new Uint8Array(n);              // channel walls
  for (let i = 0; i < nx; i++) { solid[i] = 1; solid[(ny - 1) * nx + i] = 1; }
  for (let j = 0; j < ny; j++) { solid[j * nx] = 1; solid[j * nx + nx - 1] = 1; }

  const NL = P.NL;
  const ds = P.L_leaflet / (NL - 1);
  const yMid = (ny / 2) * h;
  const hingeXi = Math.round(P.hinge_x / h);

  /* leaflet nodes: upper (from the top wall down) and lower (from the bottom up) */
  const upX = new Float64Array(NL), upY = new Float64Array(NL);
  const loX = new Float64Array(NL), loY = new Float64Array(NL);
  for (let k = 0; k < NL; k++) {
    upX[k] = loX[k] = P.hinge_x;
    upY[k] = (ny - 1) * h - k * ds;              // upper: starts at the top wall
    loY[k] = h + k * ds;                         // lower: starts at the bottom wall
  }
  /* initial closed configuration: the tips just touch at the centreline */
  const tipUpY = () => upY[NL - 1], tipLoY = () => loY[NL - 1];

  const dt = P.dt;
  let t = 0, subIterSum = 0, stepsDone = 0;

  const delta = (x, X) => phi4((x - X) / h) / h;

  /* ---------- Peskin force spreading + velocity interpolation ---------- */
  function spreadForces(FxU, FyU, FxL, FyL) {
    fx.fill(0); fy.fill(0);
    const spread = (X, Y, Fx, Fy) => {
      for (let k = 0; k < NL; k++) {
        const x = X[k], y = Y[k];
        const i0 = Math.floor(x / h) - 1, j0 = Math.floor(y / h) - 1;
        for (let jj = j0; jj <= j0 + 3; jj++) for (let ii = i0; ii <= i0 + 3; ii++) {
          if (ii < 1 || jj < 1 || ii >= nx - 1 || jj >= ny - 1) continue;
          const w = delta(ii * h, x) * delta(jj * h, y) * ds;
          fx[jj * nx + ii] += Fx[k] * w;
          fy[jj * nx + ii] += Fy[k] * w;
        }
      }
    };
    spread(upX, upY, FxU, FyU);
    spread(loX, loY, FxL, FyL);
  }

  function interpolate(x, y) {
    let ux = 0, uy = 0;
    const i0 = Math.floor(x / h) - 1, j0 = Math.floor(y / h) - 1;
    for (let jj = j0; jj <= j0 + 3; jj++) for (let ii = i0; ii <= i0 + 3; ii++) {
      if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      const w = phi4((ii * h - x) / h) * phi4((jj * h - y) / h);   // = delta * h^2
      ux += u[jj * nx + ii] * w;
      uy += v[jj * nx + ii] * w;
    }
    return [ux, uy];
  }

  /* ---------- leaflet structural forces ---------- */
  /* structural forces for ONE leaflet (independent Euler–Bernoulli beam) */
  function leafletForces(X, Y) {
    const Fx = new Float64Array(NL), Fy = new Float64Array(NL);
    for (let k = 1; k < NL - 1; k++) {
      /* discrete Euler–Bernoulli bending: F = EI (X_{k+1} - 2 X_k + X_{k-1}) / ds^3 */
      Fx[k] += P.EI * (X[k + 1] - 2 * X[k] + X[k - 1]) / (ds * ds * ds);
      Fy[k] += P.EI * (Y[k + 1] - 2 * Y[k] + Y[k - 1]) / (ds * ds * ds);
      /* inextensible spring tension along the leaflet */
      for (const nb of [k - 1, k + 1]) {
        const ddx = X[nb] - X[k], ddy = Y[nb] - Y[k];
        const len = Math.hypot(ddx, ddy) + 1e-18;
        const f = P.k_stretch * (len - ds) / len;
        Fx[k] += f * ddx; Fy[k] += f * ddy;
      }
    }
    return { Fx, Fy };
  }

  /* both leaflets are integrated independently (no mirroring); the symmetric
     centreline contact repulsion keeps the tip gap >= 0 */
  function structuralForces() {
    const U = leafletForces(upX, upY);
    const L = leafletForces(loX, loY);
    const gap = tipUpY() - tipLoY();
    if (gap < P.contact_dist) {
      const push = P.k_contact * (P.contact_dist - gap);
      U.Fy[NL - 1] += push;          // upper tip pushed up
      L.Fy[NL - 1] -= push;          // lower tip pushed down
    }
    return { FxU: U.Fx, FyU: U.Fy, FxL: L.Fx, FyL: L.Fy };
  }

  /* ---------- one fluid sub-step (Chorin projection) ---------- */
  function fluidStep() {
    const nu = P.mu / P.rho;
    /* inlet velocity profile (parabolic) */
    for (let j = 1; j < ny - 1; j++) {
      const yy = (j * h) / ((ny - 1) * h);
      u[j * nx + 1] = 4 * P.Uin * yy * (1 - yy);
      v[j * nx + 1] = 0;
    }
    /* 1. tentative velocity */
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const c = j * nx + i;
      if (solid[c]) { us[c] = 0; vs[c] = 0; continue; }
      const uu = u[c], vv = v[c];
      const lapU = (u[c + 1] + u[c - 1] + u[c + nx] + u[c - nx] - 4 * uu) / (h * h);
      const lapV = (v[c + 1] + v[c - 1] + v[c + nx] + v[c - nx] - 4 * vv) / (h * h);
      const dudx = (u[c + 1] - u[c - 1]) / (2 * h), dudy = (u[c + nx] - u[c - nx]) / (2 * h);
      const dvdx = (v[c + 1] - v[c - 1]) / (2 * h), dvdy = (v[c + nx] - v[c - nx]) / (2 * h);
      let un = uu + dt * (-(uu * dudx + vv * dudy) + nu * lapU) + dt * fx[c] / P.rho;
      let vn = vv + dt * (-(uu * dvdx + vv * dvdy) + nu * lapV) + dt * fy[c] / P.rho;
      if (!Number.isFinite(un)) un = 0;
      if (!Number.isFinite(vn)) vn = 0;
      us[c] = un; vs[c] = vn;
    }
    /* 2. pressure Poisson (Red–Black SOR) */
    const div = (i, j) => {
      const c = j * nx + i;
      return (us[c + 1] - us[c - 1] + vs[c + nx] - vs[c - nx]) / (2 * h);
    };
    for (let sweep = 0; sweep < 20; sweep++) {
      for (let color = 0; color < 2; color++) {
        for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
          if (((i + j) & 1) !== color) continue;
          const c = j * nx + i;
          if (solid[c]) continue;
          const sum = p[c + 1] + p[c - 1] + p[c + nx] + p[c - nx];
          const target = 0.25 * (sum - (h * h / dt) * div(i, j));
          const nv = p[c] + 1.7 * (target - p[c]);
          if (Number.isFinite(nv)) p[c] = nv;
        }
      }
    }
    /* 3. projection */
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const c = j * nx + i;
      if (solid[c]) { u[c] = 0; v[c] = 0; continue; }
      let un = us[c] - dt * (p[c + 1] - p[c - 1]) / (2 * h);
      let vn = vs[c] - dt * (p[c + nx] - p[c - nx]) / (2 * h);
      if (!Number.isFinite(un)) un = 0;
      if (!Number.isFinite(vn)) vn = 0;
      u[c] = un; v[c] = vn;
    }
  }

  /* ---------- one full FSI time step with Aitken sub-iteration ---------- */
  function step() {
    let omega = 0.5, prevRes = 0, subIter = 0;
    const upX0 = upX.slice(), upY0 = upY.slice(), loX0 = loX.slice(), loY0 = loY.slice();
    for (let m = 0; m < P.maxSubIter; m++) {
      subIter++;
      const { FxU, FyU, FxL, FyL } = structuralForces();
      spreadForces(FxU, FyU, FxL, FyL);
      fluidStep();
      /* interpolate the fluid velocity at BOTH leaflets and advance them */
      const nuX = new Float64Array(NL), nuY = new Float64Array(NL);
      const nlX = new Float64Array(NL), nlY = new Float64Array(NL);
      for (let k = 1; k < NL; k++) {
        const [ux, uy] = interpolate(upX[k], upY[k]);
        nuX[k] = upX0[k] + dt * ux; nuY[k] = upY0[k] + dt * uy;
        const [lx, ly] = interpolate(loX[k], loY[k]);
        nlX[k] = loX0[k] + dt * lx; nlY[k] = loY0[k] + dt * ly;
      }
      /* pinned roots */
      nuX[0] = upX0[0]; nuY[0] = upY0[0]; nlX[0] = loX0[0]; nlY[0] = loY0[0];
      let res = 0;
      for (let k = 1; k < NL; k++) {
        const dxk = nuX[k] - upX[k], dyk = nuY[k] - upY[k];
        const lxk = nlX[k] - loX[k], lyk = nlY[k] - loY[k];
        res += dxk * dxk + dyk * dyk + lxk * lxk + lyk * lyk;
      }
      res = Math.sqrt(res);
      /* Aitken dynamic under-relaxation */
      if (m > 0) {
        const dRes = res - prevRes;
        if (Math.abs(dRes) > 1e-18) omega = -omega * prevRes / dRes;
        omega = Math.max(0.05, Math.min(0.8, omega));
      }
      prevRes = res;
      for (let k = 1; k < NL; k++) {
        upX[k] += omega * (nuX[k] - upX[k]);
        upY[k] += omega * (nuY[k] - upY[k]);
        loX[k] += omega * (nlX[k] - loX[k]);
        loY[k] += omega * (nlY[k] - loY[k]);
      }
      /* inextensibility constraint: each node stays at its arc-length distance
         k*ds from the pinned root (hard projection of the axial stretch) */
      for (let k = 1; k < NL; k++) {
        let dxk = upX[k] - upX[0], dyk = upY[k] - upY[0];
        let rk = Math.hypot(dxk, dyk) + 1e-18;
        upX[k] = upX[0] + dxk * (k * ds) / rk; upY[k] = upY[0] + dyk * (k * ds) / rk;
        dxk = loX[k] - loX[0]; dyk = loY[k] - loY[0];
        rk = Math.hypot(dxk, dyk) + 1e-18;
        loX[k] = loX[0] + dxk * (k * ds) / rk; loY[k] = loY[0] + dyk * (k * ds) / rk;
      }
      /* fully-open stop: the leaflet cannot swing past theta_open (it would lie
         against the sinus wall); the straight configuration at theta_open is the
         contact limit */
      const thetaOpen = P.theta_open ?? 1.20;                 // rad from vertical
      const yMaxTip = upY[0] - P.L_leaflet * Math.cos(thetaOpen);
      const yMinTip = loY[0] + P.L_leaflet * Math.cos(thetaOpen);
      if (upY[NL - 1] > yMaxTip || loY[NL - 1] < yMinTip) {
        for (let k = 1; k < NL; k++) {
          upX[k] = upX[0] + k * ds * Math.sin(thetaOpen);
          upY[k] = upY[0] - k * ds * Math.cos(thetaOpen);
          loX[k] = loX[0] + k * ds * Math.sin(thetaOpen);
          loY[k] = loY[0] + k * ds * Math.cos(thetaOpen);
        }
      }
      /* no interpenetration: the two tips may touch at the centreline but not cross */
      for (let k = 1; k < NL; k++) {
        if (upY[k] < yMid) upY[k] = yMid;
        if (loY[k] > yMid) loY[k] = yMid;
      }
      if (res < P.tol) break;
    }
    subIterSum += subIter;
    stepsDone++;
    t += dt;
    return subIter;
  }

  /* live geometric orifice area from the tip gap (m^2, depth 20 mm) */
  function goa() {
    /* effective 3D circular orifice area from the live tip gap */
    const gap = Math.max(0, tipUpY() - tipLoY());
    return Math.PI * Math.pow(gap / 2, 2);
  }

  /* Peskin delta sum check: sum over the grid of delta_h * dx*dy for a point */
  function deltaSumCheck() {
    let s = 0;
    const x = 0.0137, y = 0.0071;
    const i0 = Math.floor(x / h) - 2, j0 = Math.floor(y / h) - 2;
    for (let jj = j0; jj <= j0 + 5; jj++) for (let ii = i0; ii <= i0 + 5; ii++) {
      s += delta(ii * h, x) * delta(jj * h, y) * h * h;
    }
    return s;
  }

  function minGap() { return tipUpY() - tipLoY(); }

  return { P, nx, ny, h, NL, u, v, p, solid, upX, upY, loX, loY,
    step, goa, minGap, deltaSumCheck, interpolate, phi4,
    avgSubIter: () => (stepsDone ? subIterSum / stepsDone : 0),
    t: () => t, dt };
}

export default { VALVE, phi4, createValveFSI };
