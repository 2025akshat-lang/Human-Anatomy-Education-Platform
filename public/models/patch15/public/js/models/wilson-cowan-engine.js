/* Human Atlas — Wilson–Cowan neural population model (educational only).

   Units: t in ms, E and I dimensionless mean firing activities in [0, 1].
     tau_E dE/dt = -E + (k_E - r_E E) S_E(c_EE E - c_EI I + P(t))
     tau_I dI/dt = -I + (k_I - r_I I) S_I(c_IE E - c_II I + Q(t))
   Shifted logistic so S(0) = 0:
     S_X(x) = 1/(1+exp(-a_X (x - theta_X))) - 1/(1+exp(a_X theta_X))
     k_X    = 1 - 1/(1+exp(a_X theta_X))
 */

export const WC_DEFAULTS = {
  c_EE: 16, c_EI: 12, c_IE: 15, c_II: 3,
  a_E: 1.3, theta_E: 4.0, a_I: 2.0, theta_I: 3.7,
  tau_E: 8.0, tau_I: 8.0, r_E: 1.0, r_I: 1.0, Q: 0,
};

const clampExp = (z) => Math.exp(Math.max(-60, Math.min(60, z)));

export function sigmoidShifted(x, a, theta) {
  const raw = 1 / (1 + clampExp(-a * (x - theta)));
  const base = 1 / (1 + clampExp(a * theta));
  return raw - base;
}
export function asymptote(a, theta) {
  return 1 - 1 / (1 + clampExp(a * theta));
}

export function createWilsonCowan(opts = {}) {
  const P = Object.assign({}, WC_DEFAULTS, opts);
  const dt = opts.dt ?? 0.1;
  const sigma = opts.sigma ?? 0;
  let seed = (opts.seed ?? 12345) >>> 0;
  const rng = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const kE = asymptote(P.a_E, P.theta_E), kI = asymptote(P.a_I, P.theta_I);
  let E = opts.E0 ?? 0.05, I = opts.I0 ?? 0.05;
  let t = 0;
  const hist = { t: [], E: [], I: [] };

  const fE = (e, i, Pext) => (-e + (kE - P.r_E * e) * sigmoidShifted(P.c_EE * e - P.c_EI * i + Pext, P.a_E, P.theta_E)) / P.tau_E;
  const fI = (e, i, Qext) => (-i + (kI - P.r_I * i) * sigmoidShifted(P.c_IE * e - P.c_II * i + Qext, P.a_I, P.theta_I)) / P.tau_I;

  function step(Pext = 0, Qext = P.Q) {
    /* RK4 */
    const k1e = fE(E, I, Pext), k1i = fI(E, I, Qext);
    const k2e = fE(E + dt / 2 * k1e, I + dt / 2 * k1i, Pext), k2i = fI(E + dt / 2 * k1e, I + dt / 2 * k1i, Qext);
    const k3e = fE(E + dt / 2 * k2e, I + dt / 2 * k2i, Pext), k3i = fI(E + dt / 2 * k2e, I + dt / 2 * k2i, Qext);
    const k4e = fE(E + dt * k3e, I + dt * k3i, Pext), k4i = fI(E + dt * k3e, I + dt * k3i, Qext);
    E += dt / 6 * (k1e + 2 * k2e + 2 * k3e + k4e);
    I += dt / 6 * (k1i + 2 * k2i + 2 * k3i + k4i);
    if (sigma > 0) { E += sigma * Math.sqrt(dt) * (rng() * 2 - 1); I += sigma * Math.sqrt(dt) * (rng() * 2 - 1); }
    if (!Number.isFinite(E)) E = 0.05;
    if (!Number.isFinite(I)) I = 0.05;
    E = Math.min(1, Math.max(0, E));
    I = Math.min(1, Math.max(0, I));
    t += dt;
    hist.t.push(t); hist.E.push(E); hist.I.push(I);
    return { E, I };
  }

  return { step, get E() { return E; }, get I() { return I; }, hist, P, dt, t: () => t };
}

/* Fixed points and linear stability for the 2x2 system at constant drive P. */
export function wcFixedPoints(P, Pext = 0) {
  const kE = asymptote(P.a_E, P.theta_E), kI = asymptote(P.a_I, P.theta_I);
  const fE = (e, i) => (-e + (kE - P.r_E * e) * sigmoidShifted(P.c_EE * e - P.c_EI * i + Pext, P.a_E, P.theta_E)) / P.tau_E;
  const fI = (e, i) => (-i + (kI - P.r_I * i) * sigmoidShifted(P.c_IE * e - P.c_II * i + P.Q, P.a_I, P.theta_I)) / P.tau_I;
  const roots = [];
  const n = 60;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
    const e0 = a / n, i0 = b / n;
    /* Newton on 2x2 system */
    let e = e0, i = i0;
    for (let k = 0; k < 30; k++) {
      const F = fE(e, i), G = fI(e, i);
      const h = 1e-6;
      const a11 = (fE(e + h, i) - F) / h, a12 = (fE(e, i + h) - F) / h;
      const a21 = (fI(e + h, i) - G) / h, a22 = (fI(e, i + h) - G) / h;
      const det = a11 * a22 - a12 * a21;
      if (Math.abs(det) < 1e-14) break;
      const de = (a22 * F - a12 * G) / det, di = (-a21 * F + a11 * G) / det;
      e -= de; i -= di;
      if (Math.abs(de) + Math.abs(di) < 1e-12) break;
    }
    if (!Number.isFinite(e) || !Number.isFinite(i)) continue;
    if (e < -0.1 || e > 1.1 || i < -0.1 || i > 1.1) continue;
    if (Math.abs(fE(e, i)) < 1e-8 && Math.abs(fI(e, i)) < 1e-8) {
      if (!roots.some((r) => Math.abs(r.E - e) < 1e-5 && Math.abs(r.I - i) < 1e-5)) roots.push({ E: e, I: i });
    }
  }
  return roots;
}

export default { WC_DEFAULTS, sigmoidShifted, asymptote, createWilsonCowan, wcFixedPoints };
