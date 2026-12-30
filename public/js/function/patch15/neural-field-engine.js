/* Human Atlas — Amari neural field equation (educational only).

     tau du(x,t)/dt = -u(x,t) + (w * f(u))(x,t) + h + I_ext(x,t)
     f(u) = 1 / (1 + exp(-beta (u - theta)))      (or a Heaviside step)
     w(r) = A_ex exp(-r^2 / (2 sigma_ex^2)) - A_in exp(-r^2 / (2 sigma_in^2))

   Convolution is done with a self-contained radix-2 FFT: O(N log N) on a 1D ring
   (N = 256) or a 2D sheet (128 x 128), periodic boundaries.
 */

export const NF_DEFAULTS = {
  tau: 10.0, beta: 4.0, theta: 0.0,
  A_ex: 1.0, sigma_ex: 2.0, A_in: 0.5, sigma_in: 5.0,
  h: 0.0, dt: 0.05,
};

/* ---------------- radix-2 FFT (in-place, Float64Array re/im) --------------- */
function fft1d(re, im, inverse) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = 2 * Math.PI / len * (inverse ? 1 : -1);
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

export function fft2d(re, im, nx, ny, inverse) {
  const r = new Float64Array(nx), i2 = new Float64Array(nx);
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) { r[x] = re[y * nx + x]; i2[x] = im[y * nx + x]; }
    fft1d(r, i2, inverse);
    for (let x = 0; x < nx; x++) { re[y * nx + x] = r[x]; im[y * nx + x] = i2[x]; }
  }
  const c = new Float64Array(ny), d = new Float64Array(ny);
  for (let x = 0; x < nx; x++) {
    for (let y = 0; y < ny; y++) { c[y] = re[y * nx + x]; d[y] = im[y * nx + x]; }
    fft1d(c, d, inverse);
    for (let y = 0; y < ny; y++) { re[y * nx + x] = c[y]; im[y * nx + x] = d[y]; }
  }
}

export function createNeuralField(opts = {}) {
  const P = Object.assign({}, NF_DEFAULTS, opts);
  const Nx = opts.Nx ?? 256, Ny = opts.Ny ?? 1;   // Ny = 1 -> 1D ring
  const L = opts.L ?? 20;                         // half domain (1D: [-L, L])
  const twoD = Ny > 1;
  const dx = opts.dx ?? (twoD ? (2 * L) / Nx : (2 * L) / Nx);
  const n = Nx * Ny;

  const u = new Float32Array(n), u2 = new Float32Array(n);
  const Iext = new Float32Array(n);
  const adapt = new Float32Array(n);            // optional linear adaptation a(x)
  const gAdapt = opts.gAdapt ?? 0, tauA = opts.tauA ?? 50;

  /* ---- build the Mexican-hat kernel and its FFT ---- */
  const kr = new Float64Array(n), ki = new Float64Array(n);
  for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
    const di = Math.min(i, Nx - i) * dx;
    const dj = twoD ? Math.min(j, Ny - j) * dx : 0;
    const r2 = di * di + dj * dj;
    kr[j * Nx + i] = P.A_ex * Math.exp(-r2 / (2 * P.sigma_ex * P.sigma_ex))
      - P.A_in * Math.exp(-r2 / (2 * P.sigma_in * P.sigma_in));
  }
  fft2d(kr, ki, Nx, Ny, false);

  const fr = new Float64Array(n), fi = new Float64Array(n);

  const firing = (x) => (opts.heaviside ? (x >= P.theta ? 1 : 0) : 1 / (1 + Math.exp(-P.beta * (x - P.theta))));

  function step(dtRequested) {
    const dt = dtRequested ?? P.dt;
    /* 1. f(u) -> FFT -> multiply by kernel -> IFFT */
    for (let k = 0; k < n; k++) { fr[k] = firing(u[k]); fi[k] = 0; }
    fft2d(fr, fi, Nx, Ny, false);
    for (let k = 0; k < n; k++) {
      const a = fr[k], b = fi[k];
      fr[k] = a * kr[k] - b * ki[k];
      fi[k] = a * ki[k] + b * kr[k];
    }
    fft2d(fr, fi, Nx, Ny, true);

    /* 2. Euler update of u */
    for (let k = 0; k < n; k++) {
      const conv = fr[k];
      const du = (-u[k] + conv + P.h + Iext[k] - gAdapt * adapt[k]) / P.tau;
      let next = u[k] + dt * du;
      if (!Number.isFinite(next)) next = 0;
      u2[k] = next;
      if (gAdapt > 0) { adapt[k] += dt * (-adapt[k] + u[k]) / tauA; if (!Number.isFinite(adapt[k])) adapt[k] = 0; }
    }
    u.set(u2);
    return dt;
  }

  /* transient cue: add a localised input for cueMs then remove */
  function cue(cx, cy, amp, radiusCells) {
    for (let j = 0; j < Ny; j++) for (let i = 0; i < Nx; i++) {
      const di = Math.min(Math.abs(i - cx), Nx - Math.abs(i - cx));
      const dj = twoD ? Math.min(Math.abs(j - cy), Ny - Math.abs(j - cy)) : 0;
      if (di * di + dj * dj <= radiusCells * radiusCells) Iext[j * Nx + i] = amp;
    }
  }
  function clearCue() { Iext.fill(0); }

  function bumpPeak() {
    let mx = -1e9, mi = 0;
    for (let k = 0; k < n; k++) if (u[k] > mx) { mx = u[k]; mi = k; }
    return { peak: mx, index: mi };
  }

  return { Nx, Ny, dx, L, u, Iext, adapt, P, step, cue, clearCue, bumpPeak, firing };
}

export default { NF_DEFAULTS, fft1d, fft2d, createNeuralField };
