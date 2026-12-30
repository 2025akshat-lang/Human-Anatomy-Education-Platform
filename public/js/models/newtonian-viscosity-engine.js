/* Human Atlas — Newtonian vs non-Newtonian tube flow (educational only).

   Hagen–Poiseuille laminar tube flow  Q = pi dP r^4 / (8 mu L), parabolic
   velocity profile u(r), Reynolds number Re and wall shear stress
   tau_w = 4 mu Q / (pi r^3), contrasted against Carreau–Yasuda flow.
   Units: Pa, m, Pa·s, m/s.
 */
export const VISC = {
  dP: 100,           // Pa pressure drop
  r: 1.0e-3,         // m radius
  L: 0.10,           // m length
  rho: 1060,         // kg/m^3
  mu: 3.5e-3,        // Pa·s Newtonian viscosity
  mu_inf: 0.00345, mu_0: 0.056, lambda: 3.313, n: 0.3568, a: 2.0,
};

export function hagenPoiseuille(p = VISC) {
  if ([...arguments].slice(1, 4).some(v => v !== undefined && (!Number.isFinite(v) || v <= 0))) throw new RangeError("Radius, length, and viscosity must be positive finite numbers");
  const Q = Math.PI * p.dP * Math.pow(p.r, 4) / (8 * p.mu * p.L);
  const uMax = 2 * Q / (Math.PI * p.r * p.r);
  const Re = p.rho * (Q / (Math.PI * p.r * p.r)) * (2 * p.r) / p.mu;
  const tauW = 4 * p.mu * Q / (Math.PI * Math.pow(p.r, 3));
  return { Q, uMax, Re, tauW };
}

export function profile(r, p = VISC) {
  const { uMax } = hagenPoiseuille(p);
  return uMax * (1 - Math.pow(r / p.r, 2));
}

export function carreauYasuda(g, p = VISC) {
  const x = Math.max(Math.abs(g), 1e-6);
  const t = Math.pow(1 + Math.pow(p.lambda * x, p.a), (p.n - 1) / p.a);
  return p.mu_inf + (p.mu_0 - p.mu_inf) * t;
}

/* iterative non-Newtonian Poiseuille: wall shear rate 4Q/(pi r^3) sets mu_app */
export function nonNewtonianFlow(p = VISC, iter = 40) {
  let mu = p.mu, Q = 0;
  for (let i = 0; i < iter; i++) {
    Q = Math.PI * p.dP * Math.pow(p.r, 4) / (8 * mu * p.L);
    const gW = 4 * Q / (Math.PI * Math.pow(p.r, 3));
    mu = 0.5 * mu + 0.5 * carreauYasuda(gW, p);
  }
  return { Q, muApp: mu };
}

export default { VISC, hagenPoiseuille, profile, carreauYasuda, nonNewtonianFlow };
