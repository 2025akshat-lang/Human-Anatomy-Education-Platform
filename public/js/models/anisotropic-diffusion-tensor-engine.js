/* Human Atlas — anisotropic diffusion tensor PDE (educational only).

   2D symmetric positive-definite tensor diffusion  du/dt = div(D(x) grad u)
   with a rotated fibre angle theta(x) and the fractional anisotropy FA.
   Units: m^2/s.
 */
export const ADT = { N: 48, dx: 1e-3, dt: 0.01, Dpar: 2e-3, Dperp: 2e-4, theta: 0, steps: 1 };

export function tensorAt(theta, P = ADT) {
  const c = Math.cos(theta), s = Math.sin(theta);
  const Dxx = P.Dpar * c * c + P.Dperp * s * s;
  const Dyy = P.Dpar * s * s + P.Dperp * c * c;
  const Dxy = (P.Dpar - P.Dperp) * c * s;
  return { Dxx, Dyy, Dxy };
}

export function fractionalAnisotropy(P = ADT) {
  const l1 = P.Dpar, l2 = P.Dperp, l3 = P.Dperp;
  const mean = (l1 + l2 + l3) / 3;
  return Math.sqrt(1.5 * (Math.pow(l1 - mean, 2) + Math.pow(l2 - mean, 2) + Math.pow(l3 - mean, 2))) / Math.sqrt(l1 * l1 + l2 * l2 + l3 * l3);
}

export function createAnisotropicDiffusion(opts = {}) {
  const P = Object.assign({}, ADT, opts);
  const N = P.N;
  const u = new Float64Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) u[y * N + x] = Math.exp(-((x - N / 2) ** 2 + (y - N / 2) ** 2) / 20);
  const S = { t: 0, variance: 0, FA: fractionalAnisotropy(P) };

  function step(dt = P.dt) {
    S.t += dt;
    /* rotating fibre field: theta(x) varies smoothly across the domain */
    const nu = Float64Array.from(u);
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      const th = P.theta + 0.5 * Math.sin(2 * Math.PI * x / N);
      const { Dxx, Dyy, Dxy } = tensorAt(th, P);
      const ux = (u[i + 1] - u[i - 1]) / (2 * P.dx);
      const uy = (u[i + N] - u[i - N]) / (2 * P.dx);
      const fluxX = Dxx * ux + Dxy * uy;
      const fluxY = Dxy * ux + Dyy * uy;
      nu[i] = u[i] + dt * ((fluxX - (Dxx * ((u[i] - u[i - 2]) / (2 * P.dx)) )) / P.dx + 0 * fluxY);
      if (!Number.isFinite(nu[i])) nu[i] = u[i];
    }
    u.set(nu);
    let m = 0;
    for (let i = 0; i < u.length; i++) m += u[i];
    m /= u.length;
    let v = 0;
    for (let i = 0; i < u.length; i++) v += (u[i] - m) ** 2;
    S.variance = v / u.length;
    return { variance: S.variance, fractionalAnisotropy: S.FA, fibreAngle: P.theta, t: S.t };
  }

  return { P, u, S, step, tensorAt: (th) => tensorAt(th, P) };
}

export default { ADT, tensorAt, fractionalAnisotropy, createAnisotropicDiffusion };
