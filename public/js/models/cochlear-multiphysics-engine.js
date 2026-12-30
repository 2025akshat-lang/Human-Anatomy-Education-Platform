/* Human Atlas — multiphysics cochlear mechanics (educational only).

   Three coupled domains on N = 256 tonotopic sections (base x = 0, f_CF =
   20 kHz -> apex x = 35 mm, f_CF = 20 Hz, Greenwood map):
     1. hydrodynamics: scala vestibuli / scala tympani pressure difference
        p_d(x,t) with the long-wave fluid operator
            d2 p_d/dx2 = (2 rho / (H W_eff)) d2 y_bm/dt2
        solved by a tridiagonal (Thomas) sweep every time step
     2. micromechanics: basilar membrane (BM) + tectorial membrane (TM) coupled
        resonators giving radial stereocilia shear u_hb(x,t)
     3. mechanoelectrical transduction: asymmetric Boltzmann MET channel open
        probability P_o(u_hb) -> outer hair cell receptor potential V_ohc(x,t)
        -> prestin active force back on the BM (generating cubic distortion
        products such as 2 f1 - f2 under two-tone stimulation)
   Units: Pa, m, s, Hz, V.
 */

export const COCHLEA = {
  N: 256, L: 35e-3,          // m
  rho: 1000, H: 1.0e-3,      // m scala height
  W_eff: 0.2e-3,             // m effective BM width
  dt: 2.0e-6,                // s
  m_bm: 0.0015,              // kg/m^2 BM mass
  c_bm: 0.6,                 // damping
  g_OHC: 0.85,               // OHC active gain (0 = passive)
  v_sat: 0.02,               // m/s saturation velocity of the OHC motor
  gamma_bm: 0.5,             // TM coupling stiffness
  P_in: 1.0,                 // Pa stapes drive
  f1: 4000, f2: 6000,        // Hz two-tone stimulus
  level: 30,                 // dB SPL (scale of the drive)
};

/* Greenwood frequency–position map: f_CF(x) = A (10^(a (1 - x/L)) - k) */
export function greenwood(x, L = COCHLEA.L) {
  const A = 165.4, a = 2.1, k = 0.88;
  return A * (Math.pow(10, a * (1 - x / L)) - k);
}
export function placeOf(f, L = COCHLEA.L) {
  const A = 165.4, a = 2.1, k = 0.88;
  const v = (f / A + k);
  if (v <= 0) return L;
  return L * (1 - Math.log10(v) / a);
}

export function createCochlea(opts = {}) {
  const P = Object.assign({}, COCHLEA, opts);
  const N = P.N, dx = P.L / (N - 1);
  const y = new Float32Array(N), vy = new Float32Array(N);     // BM displacement / velocity
  const yt = new Float32Array(N);                              // TM displacement
  const pd = new Float32Array(N), acc = new Float32Array(N);
  const u_hb = new Float32Array(N), Vohc = new Float32Array(N);
  const fCF = new Float32Array(N), kbm = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    fCF[i] = greenwood(i * dx, P.L);
    kbm[i] = P.m_bm * Math.pow(2 * Math.PI * fCF[i], 2);
  }

  /* Implicit (coupled) pressure solve.  Substituting the BM equation
       m y'' = p W_eff - c y' - k y
     into the long-wave fluid operator  d2p/dx2 = coef y''  gives a modified
     Helmholtz tridiagonal system for p, solved by Thomas at every step:
       p[i+1] - (2 + dx^2 coef W_eff / m) p[i] + p[i-1]
              = -dx^2 coef (c y'[i] + k[i] y[i]) / m
     with p(0) = p_drive and dp/dx(L) = 0. */
  const a = new Float64Array(N), b = new Float64Array(N), c = new Float64Array(N), d = new Float64Array(N);
  function solvePressure(pDrive) {
    const coef = 2 * P.rho / (P.H * P.W_eff);
    const coupl = dx * dx * coef * P.W_eff / P.m_bm;
    for (let i = 0; i < N; i++) {
      const cEff = P.c_bm * (1 - P.g_OHC / (1 + Math.pow(Math.abs(vy[i]) / P.v_sat, 2)));
      a[i] = 1;
      b[i] = -2 - coupl;
      c[i] = 1;
      d[i] = -dx * dx * coef * (cEff * vy[i] + kbm[i] * y[i]) / P.m_bm;
    }
    a[0] = 0; b[0] = 1; c[0] = 0; d[0] = pDrive;
    a[N - 1] = -1; b[N - 1] = 1; c[N - 1] = 0; d[N - 1] = 0;    // Neumann at the apex
    for (let i = 1; i < N; i++) {
      const w = a[i] / b[i - 1];
      b[i] -= w * c[i - 1];
      d[i] -= w * d[i - 1];
    }
    pd[N - 1] = d[N - 1] / b[N - 1];
    for (let i = N - 2; i >= 0; i--) pd[i] = (d[i] - c[i] * pd[i + 1]) / b[i];
    return pd;
  }

  let t = 0;
  const amp = Math.pow(10, (P.level - 60) / 20);      // dB SPL -> Pa scale

  function drive(tt) {
    return amp * (Math.sin(2 * Math.PI * P.f1 * tt) + Math.sin(2 * Math.PI * P.f2 * tt));
  }

  function step(nSteps = 1) {
    const dt = P.dt;
    for (let q = 0; q < nSteps; q++) {
      solvePressure(drive(t));
      for (let i = 0; i < N; i++) {
        /* BM oscillator: m y'' + c_eff y' + k y = p_d W_eff + OHC force */
        const cEff = P.c_bm * (1 - P.g_OHC / (1 + Math.pow(Math.abs(vy[i]) / P.v_sat, 2)));
        const force = pd[i] * P.W_eff + P.gamma_bm * (yt[i] - y[i]) * kbm[i] * 0.01;
        const accel = (force - cEff * vy[i] - kbm[i] * y[i]) / P.m_bm;
        vy[i] += dt * accel;
        y[i] += dt * vy[i];
        acc[i] = accel;
        /* TM: passive follow of the BM (2-DOF coupling) */
        yt[i] += dt * (vy[i] * 0.8 - (yt[i] - y[i]) * 2000);
        /* stereocilia shear (radial) + Boltzmann MET open probability */
        u_hb[i] = (yt[i] - y[i]) * 1e3;
        const Po = 1 / (1 + Math.exp(-u_hb[i] * 2.0 + 1.0));
        /* OHC receptor potential (linearised MET current) -> prestin force */
        Vohc[i] = Po - 0.5;
        if (!Number.isFinite(y[i])) { y[i] = 0; vy[i] = 0; }
      }
      t += dt;
    }
    return t;
  }

  /* amplitude envelope of the BM displacement |y(x)| */
  function envelope() { return y; }

  function peakPlace() {
    let best = 0, bi = 0;
    for (let i = 0; i < N; i++) { const v = Math.abs(y[i]); if (v > best) { best = v; bi = i; } }
    return { index: bi, x: bi * dx, f: fCF[bi], amp: best };
  }

  /* single-frequency spectral amplitude of y at section i over a window */
  function spectralAmp(i, freq, samples) {
    let re = 0, im = 0;
    const y0 = y[i];
    for (let k = 0; k < samples; k++) {
      step(1);
      const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / (samples - 1));
      const v = y[i] * w;
      re += v * Math.cos(2 * Math.PI * freq * k * P.dt);
      im -= v * Math.sin(2 * Math.PI * freq * k * P.dt);
    }
    return Math.hypot(re, im) / samples;
  }

  return { P, N, dx, fCF, y, vy, yt, pd, u_hb, Vohc, step, envelope, peakPlace, spectralAmp, t: () => t };
}

export default { COCHLEA, greenwood, placeOf, createCochlea };
