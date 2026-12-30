/* Human Atlas — Fick's second law diffusion (educational only).

   1D / 2D explicit and Crank–Nicolson solvers for  dC/dt = D laplacian(C)
   with an analytical error-function (erfc) benchmark for the 1D semi-infinite
   case.  Units: mol/m^3, m^2/s, m, s.
 */
export const FICK = {
  D: 1.0e-9,             // m^2/s
  L: 1.0e-3,             // m domain length
  N: 101,                // nodes
  C0: 0,                 // mol/m^3 initial
  Csurf: 1.0,            // mol/m^3 surface boundary
  dt: 0.5,               // s
};

/* analytical erfc solution of the semi-infinite problem */
export function erfcApprox(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
    t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}

export function analytic(x, t, p = FICK) {
  return p.Csurf * erfcApprox(x / (2 * Math.sqrt(p.D * t)));
}

export function createFick1D(opts = {}) {
  const P = Object.assign({}, FICK, opts);
  const dx = P.L / (P.N - 1);
  const C = new Float32Array(P.N).fill(P.C0);
  C[0] = P.Csurf;
  let t = 0;

  function explicitStep(dt = P.dt) {
    const r = P.D * dt / (dx * dx);
    if (r > 0.5) return { unstable: true, r };
    const Cn = Float32Array.from(C);
    for (let i = 1; i < P.N - 1; i++) Cn[i] = C[i] + r * (C[i + 1] - 2 * C[i] + C[i - 1]);
    Cn[0] = P.Csurf; Cn[P.N - 1] = C[P.N - 1];
    C.set(Cn); t += dt;
    return { unstable: false, r };
  }

  /* Crank–Nicolson (tridiagonal Thomas) */
  function cnStep(dt = P.dt) {
    const r = P.D * dt / (2 * dx * dx);
    const n = P.N;
    const a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), d = new Float64Array(n);
    for (let i = 1; i < n - 1; i++) {
      a[i] = -r; b[i] = 1 + 2 * r; c[i] = -r;
      d[i] = r * C[i - 1] + (1 - 2 * r) * C[i] + r * C[i + 1];
    }
    a[0] = 0; b[0] = 1; c[0] = 0; d[0] = P.Csurf;
    a[n - 1] = 0; b[n - 1] = 1; c[n - 1] = 0; d[n - 1] = C[n - 1];
    for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1]; }
    const Cn = new Float32Array(n);
    Cn[n - 1] = d[n - 1] / b[n - 1];
    for (let i = n - 2; i >= 0; i--) Cn[i] = (d[i] - c[i] * Cn[i + 1]) / b[i];
    C.set(Cn); t += dt;
    return { r };
  }

  return { P, dx, C, explicitStep, cnStep, t: () => t, analytic: (x, tt) => analytic(x, tt, P) };
}

export default { FICK, erfcApprox, analytic, createFick1D };
