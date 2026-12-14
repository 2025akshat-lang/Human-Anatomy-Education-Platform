/* Aliev-Panfilov two-variable ionic model.

   A reduced model of the ventricular action potential: two state variables
   instead of the twenty-odd of a full biophysical model, but it reproduces the
   things that matter for propagation -- a sharp upstroke, a plateau, a
   refractory tail, and spiral wave breakup.

       du/dt = k u (u - a)(1 - u) - u v
       dv/dt = (eps0 + mu1 v / (u + mu2)) * ( -v - k u (u - a - 1) )

   u is the normalised transmembrane potential (0 resting, 1 excited).
   v is the slow recovery current.

   The cubic in u is what makes the tissue excitable: below threshold the
   u v term wins and the cell relaxes back; above it the cubic drives u to 1.

   The eps term makes recovery rate depend on v, which is what allows a wave to
   break up into a spiral rather than dying out as a smooth target pattern.
   That breakup is the mechanism behind fibrillation. */
export const ALIEV_PANFILOV = {
  a: 0.15,
  k: 8.0,
  eps0: 0.002,
  mu1: 0.2,
  mu2: 0.3
};

/* du/dt without the diffusion term. */
export function reactionU(u, v, p) {
  const P = p || ALIEV_PANFILOV;
  return P.k * u * (u - P.a) * (1 - u) - u * v;
}

/* dv/dt. */
export function reactionV(u, v, p) {
  const P = p || ALIEV_PANFILOV;
  const eps = P.eps0 + (P.mu1 * v) / (u + P.mu2);
  return eps * (-v - P.k * u * (u - P.a - 1));
}
