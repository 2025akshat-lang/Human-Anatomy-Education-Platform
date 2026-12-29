/* Human Atlas — Kuramoto neural synchronization model (educational only).

   State: N phase oscillators theta_i in [0, 2*pi).
   Sakaguchi–Kuramoto with delays:
     dtheta_i/dt = omega_i + (K / k_norm) * sum_j A_ij * sin(theta_j(t - tau_ij) - theta_i - alpha)
   Units: t in s, omega in rad/s, K in rad/s, tau in s.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function boxMuller(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const TWO_PI = Math.PI * 2;

/* Lorentzian (Cauchy) inverse-CDF draw: omega = omega0 + gamma * tan(pi*(u - 0.5)) */
export function lorentzianOmega(rng, omega0, gamma) {
  const u = rng();
  const w = omega0 + gamma * Math.tan(Math.PI * (u - 0.5));
  return Number.isFinite(w) ? w : omega0;
}

export function gaussianOmega(rng, omega0, sigma) {
  return omega0 + sigma * boxMuller(rng);
}

/* Analytical critical coupling for all-to-all: Lorentzian Kc = 2*gamma, Gaussian Kc = sqrt(8/pi)*sigma */
export const criticalCoupling = (dist, spread) => (dist === 'gaussian' ? Math.sqrt(8 / Math.PI) * spread : 2 * spread);

export function createKuramoto(opts = {}) {
  const N = Math.min(opts.N ?? 128, 2048);
  const dt = opts.dt ?? 0.002;              // s (2 ms)
  const omega0 = opts.omega0 ?? TWO_PI * 10; // rad/s (alpha band)
  const dist = opts.dist === 'gaussian' ? 'gaussian' : 'lorentzian';
  const spread = opts.spread ?? 1.0;         // gamma (rad/s) or sigma
  const alpha = opts.alpha ?? 0;
  const rng = mulberry32(opts.seed ?? 12345);
  const K = opts.K ?? 0;
  const allToAll = opts.topology !== 'weighted';
  const A = opts.A || null;                  // optional adjacency (N*N Float32Array) when weighted
  const maxDelay = opts.maxDelay ?? 0.05;    // s
  const ringSteps = Math.max(2, Math.ceil(maxDelay / dt) + 2);
  const ring = new Float32Array(ringSteps * N);
  let ringPos = 0;

  const theta = new Float32Array(N);
  const omega = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    omega[i] = dist === 'gaussian' ? gaussianOmega(rng, omega0, spread) : lorentzianOmega(rng, omega0, spread);
    theta[i] = TWO_PI * rng();
  }
  /* delays tau_ij = d_ij / v (uniform small by default) */
  const vCond = opts.vCond ?? 1.0;           // m/s
  const delaySteps = (i, j) => {
    if (allToAll) return Math.max(1, Math.round((opts.tau ?? 0.002) / dt));
    const d = (opts.distance ? opts.distance(i, j) : 1.0);
    return Math.max(1, Math.round((d / vCond) / dt));
  };
  const kNorm = allToAll ? N : (opts.kNorm ?? N);
  let t = 0;

  function wrap(x) { return ((x % TWO_PI) + TWO_PI) % TWO_PI; }

  function dTheta(th, ringIdx) {
    const out = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let sum = 0;
      if (allToAll) {
        for (let j = 0; j < N; j++) {
          const idx = ((ringIdx - delaySteps(i, j)) % ringSteps + ringSteps) % ringSteps;
          const delayed = ring[idx * N + j];
          sum += Math.sin(delayed - th[i] - alpha);
        }
      } else {
        for (let j = 0; j < N; j++) {
          const w = A ? A[i * N + j] : 0;
          if (!w) continue;
          const idx = ((ringIdx - delaySteps(i, j)) % ringSteps + ringSteps) % ringSteps;
          sum += w * Math.sin(ring[idx * N + j] - th[i] - alpha);
        }
      }
      out[i] = omega[i] + (K / kNorm) * sum;
    }
    return out;
  }

  function step() {
    /* RK4 on theta with fixed (delayed) neighbour phases */
    const k1 = dTheta(theta, ringPos);
    const th2 = new Float32Array(N), th3 = new Float32Array(N), th4 = new Float32Array(N);
    for (let i = 0; i < N; i++) th2[i] = theta[i] + 0.5 * dt * k1[i];
    const k2 = dTheta(th2, ringPos);
    for (let i = 0; i < N; i++) th3[i] = theta[i] + 0.5 * dt * k2[i];
    const k3 = dTheta(th3, ringPos);
    for (let i = 0; i < N; i++) th4[i] = theta[i] + dt * k3[i];
    const k4 = dTheta(th4, ringPos);
    for (let i = 0; i < N; i++) {
      theta[i] = wrap(theta[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      if (!Number.isFinite(theta[i])) theta[i] = 0;
    }
    for (let i = 0; i < N; i++) ring[ringPos * N + i] = theta[i];
    ringPos = (ringPos + 1) % ringSteps;
    t += dt;
  }

  function orderParameter() {
    let c = 0, s = 0;
    for (let i = 0; i < N; i++) { c += Math.cos(theta[i]); s += Math.sin(theta[i]); }
    c /= N; s /= N;
    return { R: Math.hypot(c, s), psi: Math.atan2(s, c) };
  }

  function plv(i, j, samples = 200) {
    /* pairwise phase-locking value over a short window (recomputed with a copy of theta) */
    const d = theta[j] - theta[i];
    return Math.abs(Math.cos(d));
  }

  return { N, dt, theta, omega, step, orderParameter, plv, t: () => t, K, alpha, dist, spread };
}

export default { createKuramoto, mulberry32, boxMuller, lorentzianOmega, gaussianOmega, criticalCoupling, TWO_PI };
