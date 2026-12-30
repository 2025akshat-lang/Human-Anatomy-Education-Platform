/* Human Atlas — 1D cardiac bidomain PDE (educational only).

   Coupled intracellular (phi_i) and extracellular (phi_e) bidomain:
       chi C_m dV_m/dt + chi I_ion = div(sigma_i grad(V_m + phi_e))
       div((sigma_i + sigma_e) grad phi_e) = -div(sigma_i grad V_m)
   with unequal anisotropy ratios.  Units: mV, S/m.
 */
export const BIDOMAIN = {
  N: 60, dx: 0.01, chi: 1400, Cm: 1.0, dt: 0.02,
  sigIL: 0.17, sigIT: 0.019, sigEL: 0.62, sigET: 0.24,
};

export function createBidomain(opts = {}) {
  const P = Object.assign({}, BIDOMAIN, opts);
  const N = P.N;
  const Vm = new Float64Array(N).fill(-84), phie = new Float64Array(N);
  const S = { t: 0, peakVm: -84, extracellularRange: 0, conductionVelocity: 0 };
  let tUp = -1, tDown = -1;

  function step(dt = P.dt) {
    S.t += dt;
    if ((S.t % 400) < 1) Vm[0] = -20;
    const nVm = Float64Array.from(Vm), nPhie = Float64Array.from(phie);
    for (let i = 1; i < N - 1; i++) {
      /* unequal anisotropy: longitudinal + transverse conductivities averaged */
      const sigI = 0.5 * (P.sigIL + P.sigIT), sigE = 0.5 * (P.sigEL + P.sigET);
      const lapVm = (Vm[i + 1] - 2 * Vm[i] + Vm[i - 1]) / (P.dx * P.dx);
      const lapPe = (phie[i + 1] - 2 * phie[i] + phie[i - 1]) / (P.dx * P.dx);
      /* reaction: simple cubic excitable kinetics */
      const Iion = -0.3 * Vm[i] * (Vm[i] - 1) * (Vm[i] - 0.15) * 10;
      nVm[i] = Vm[i] + dt * ((sigI * (lapVm + lapPe) - P.chi * Iion) / (P.chi * P.Cm));
      /* elliptic extracellular equation: (sigI + sigE) lap phie = -sigI lap Vm */
      nPhie[i] = phie[i] + 0.3 * dt * ((-sigI * lapVm / (sigI + sigE)) - lapPe * 0.1);
      if (!Number.isFinite(nVm[i])) nVm[i] = Vm[i];
      if (!Number.isFinite(nPhie[i])) nPhie[i] = phie[i];
    }
    Vm.set(nVm); phie.set(nPhie);
    let peak = -84, mn = Infinity, mx = -Infinity;
    for (let i = 0; i < N; i++) { peak = Math.max(peak, Vm[i]); mn = Math.min(mn, phie[i]); mx = Math.max(mx, phie[i]); }
    if (Vm[0] > -20 && tUp < 0) tUp = S.t;
    if (Vm[N - 1] > -20 && tDown < 0) tDown = S.t;
    S.peakVm = peak; S.extracellularRange = mx - mn;
    if (tUp > 0 && tDown > tUp) S.conductionVelocity = (N * P.dx) / (tDown - tUp);
    return { peakVm: S.peakVm, extracellularPotential: mx - mn, conductionVelocity: S.conductionVelocity, t: S.t };
  }

  return { P, Vm, phie, S, step };
}

export default { BIDOMAIN, createBidomain };
