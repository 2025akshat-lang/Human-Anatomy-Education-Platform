/* Human Atlas — explicit time integrators (educational only).

   Forward Euler, Heun (RK2) and Adams–Bashforth (AB2) with a stability-region
   map |R(z)| <= 1 and a step-size blow-up demonstration on a stiff mode.
 */
export const EXPLICIT = { lambda: -10, dt: 0.05, steps: 50 };

export function stabilityFunction(scheme, z) {
  if (scheme === 'euler') return 1 + z;
  if (scheme === 'heun') return 1 + z + z * z / 2;
  return 1 + 1.5 * z + 0.5 * z * z;              // AB2
}

export function inStabilityRegion(scheme, zr, zi) {
  /* evaluate |R(z)| for complex z (simple complex arithmetic) */
  const z = { re: zr, im: zi };
  const z2 = { re: zr * zr - zi * zi, im: 2 * zr * zi };
  let R;
  if (scheme === 'euler') R = { re: 1 + z.re, im: z.im };
  else if (scheme === 'heun') R = { re: 1 + z.re + z2.re / 2, im: z.im + z2.im / 2 };
  else R = { re: 1 + 1.5 * z.re + 0.5 * z2.re, im: 1.5 * z.im + 0.5 * z2.im };
  return Math.hypot(R.re, R.im) <= 1;
}

export function createExplicitTime(opts = {}) {
  const P = Object.assign({}, EXPLICIT, opts);
  const f = (y) => P.lambda * y;

  function run(scheme = 'euler') {
    let y = 1, yPrev = 1, fPrev = f(1);
    const trace = [y];
    for (let s = 0; s < P.steps; s++) {
      if (scheme === 'euler') y = y + P.dt * f(y);
      else if (scheme === 'heun') { const k1 = f(y); y = y + P.dt * 0.5 * (k1 + f(y + P.dt * k1)); }
      else { const fn = f(y); y = y + P.dt * (1.5 * fn - 0.5 * fPrev); fPrev = fn; }
      trace.push(y);
      if (!Number.isFinite(y) || Math.abs(y) > 1e12) break;
    }
    return { trace, stable: trace.every((v) => Number.isFinite(v) && Math.abs(v) < 1e12) };
  }

  return { P, run, stabilityFunction, inStabilityRegion };
}

export default { EXPLICIT, stabilityFunction, inStabilityRegion, createExplicitTime };
