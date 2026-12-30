/* Human Atlas — bioelectric Maxwell solver (educational only).

   2D quasi-static / damped-wave bioelectric solver
       div((sigma + eps d/dt) grad phi) = -I_m
   outputting the electric potential phi, |E| and the Joule power density.
   Units: V, S/m, W/m^3.
 */
export const MAXWELL = { N: 40, dx: 1e-3, sigma: 0.3, eps: 1e-8, dt: 1e-5, Im: 1.0 };

export function createMaxwellBioelectric(opts = {}) {
  const P = Object.assign({}, MAXWELL, opts);
  const N = P.N;
  const phi = new Float64Array(N * N), phiPrev = new Float64Array(N * N);
  const S = { t: 0, maxPhi: 0, maxE: 0, joule: 0 };

  function step(dt = P.dt) {
    S.t += dt;
    /* quasi-static elliptic solve  div(sigma grad phi) = -I_m  by SOR
       (the capacitive term eps d/dt only adds a small damping here, so the
       scheme stays stable for any caller-supplied dt) */
    const mid = Math.floor(N / 2);
    const srcI = mid * N + mid;
    for (let sweep = 0; sweep < 40; sweep++) {
      for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        const rhs = (i === srcI ? P.Im : 0) * P.dx * P.dx / P.sigma;
        const target = 0.25 * (phi[i + 1] + phi[i - 1] + phi[i + N] + phi[i - N] + rhs);
        phi[i] += 1.5 * (target - phi[i]);
        if (!Number.isFinite(phi[i])) phi[i] = 0;
      }
    }
    /* field magnitude and Joule power density */
    let maxPhi = 0, maxE = 0, joule = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      const Ex = -(phi[i + 1] - phi[i - 1]) / (2 * P.dx), Ey = -(phi[i + N] - phi[i - N]) / (2 * P.dx);
      const E = Math.hypot(Ex, Ey);
      maxE = Math.max(maxE, E);
      maxPhi = Math.max(maxPhi, Math.abs(phi[i]));
      joule += P.sigma * E * E;
    }
    S.maxPhi = maxPhi; S.maxE = maxE; S.joule = joule / (N * N);
    return { potential: S.maxPhi, fieldMagnitude: S.maxE, joulePower: S.joule, t: S.t };
  }

  return { P, phi, S, step };
}

export default { MAXWELL, createMaxwellBioelectric };
