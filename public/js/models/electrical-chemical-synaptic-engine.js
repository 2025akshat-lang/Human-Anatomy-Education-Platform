/* Human Atlas — electrical–chemical synaptic coupling (educational only).

   Couples a presynaptic Hodgkin–Huxley action potential -> voltage-gated Ca2+
   influx -> probabilistic vesicle-pool release -> postsynaptic AMPA / NMDA /
   GABA_A conductance currents driving the postsynaptic membrane potential.
   Units: mV, mM, nS.
 */
export const ECS = {
  gNa: 120, gK: 36, gL: 0.3, ENa: 50, EK: -77, EL: -54.4, Cm: 1.0,
  gCaL: 0.1, nVesicles: 10, pRelease: 0.4, qQuantal: 0.5,
  gAMPA: 0.1, gNMDA: 0.05, gGABA: 0.1, EAMPA: 0, ENMDA: 0, EGABA: -70,
  dt: 0.01,
};

export function createElectricalChemicalSynapse(opts = {}) {
  const P = Object.assign({}, ECS, opts);
  const S = { t: 0, Vpre: -65, m: 0.05, h: 0.6, n: 0.32, Ca: 0, release: 0,
    Vpost: -65, gAMPA: 0, gNMDA: 0, gGABA: 0 };
  let prevVpre = -65;

  function step(dt = P.dt) {
    S.t += dt;
    const stim = (S.t % 20) < 1 ? 10 : 0;
    /* presynaptic HH */
    const V = S.Vpre;
    const am = 0.1 * (V + 40) / (1 - Math.exp(-(V + 40) / 10));
    const bm = 4 * Math.exp(-(V + 65) / 18);
    const ah = 0.07 * Math.exp(-(V + 65) / 20);
    const bh = 1 / (1 + Math.exp(-(V + 35) / 10));
    const an = 0.01 * (V + 55) / (1 - Math.exp(-(V + 55) / 10));
    const bn = 0.125 * Math.exp(-(V + 65) / 80);
    S.m += dt * (am * (1 - S.m) - bm * S.m);
    S.h += dt * (ah * (1 - S.h) - bh * S.h);
    S.n += dt * (an * (1 - S.n) - bn * S.n);
    const INa = P.gNa * Math.pow(S.m, 3) * S.h * (V - P.ENa);
    const IK = P.gK * Math.pow(S.n, 4) * (V - P.EK);
    const IL = P.gL * (V - P.EL);
    S.Vpre += dt * (stim - INa - IK - IL) / P.Cm;
    /* voltage-gated Ca2+ influx */
    const ICaL = P.gCaL * Math.pow(1 / (1 + Math.exp(-(V + 10) / 5)), 2) * (V - 120);
    S.Ca += dt * (-S.Ca / 2 - ICaL * 1e-3);
    S.Ca = Math.max(0, S.Ca);
    /* vesicle release on the upstroke */
    const dv = S.Vpre - prevVpre; prevVpre = S.Vpre;
    S.release = dv > 0.5 ? P.nVesicles * P.pRelease * Math.min(1, dv / 10) : S.release * 0.9;
    /* postsynaptic conductances */
    S.gAMPA += dt * (S.release * P.qQuantal * 0.1 - S.gAMPA / 3);
    S.gNMDA += dt * (S.release * P.qQuantal * 0.05 - S.gNMDA / 50);
    S.gGABA += dt * (S.release * P.qQuantal * 0.03 - S.gGABA / 10);
    const Ipost = S.gAMPA * (S.Vpost - P.EAMPA) + S.gNMDA * (S.Vpost - P.ENMDA) + S.gGABA * (S.Vpost - P.EGABA);
    S.Vpost += dt * (-(S.Vpost + 65) / 10 - Ipost) / 1;
    if (!Number.isFinite(S.Vpost)) S.Vpost = -65;
    return { preV: S.Vpre, calcium: S.Ca, vesicleRelease: S.release, gAMPA: S.gAMPA, gNMDA: S.gNMDA, gGABA: S.gGABA, postV: S.Vpost, t: S.t };
  }

  return { P, S, step };
}

export default { ECS, createElectricalChemicalSynapse };
