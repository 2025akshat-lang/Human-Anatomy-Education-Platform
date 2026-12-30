/* Human Atlas — synaptic potentials (educational only).

   Conductance-based EPSP (fast AMPA + voltage-dependent NMDA with Mg2+ block
   1/(1 + ([Mg]_o/3.57) exp(-0.062 V))) and IPSP (GABA_A / GABA_B) with
   temporal and spatial summation.  Units: mV, nS, ms, mM.
 */
export const SYNAPSE = {
  C_m: 1.0,             // uF/cm^2 (normalised)
  gAMPA: 0.5, gNMDA: 0.3, gGABA: 0.4, gGABAB: 0.05,
  Mg: 1.2,              // mM extracellular Mg2+
  E_AMPA: 0, E_NMDA: 0, E_GABA: -70, E_K: -90,   // mV
  tauAMPA: 2.0, tauNMDA: 80.0, tauGABA: 5.0, tauGABAB: 150.0,  // ms
  dt: 0.05,             // ms
};

export function nmdaBlock(V, Mg = SYNAPSE.Mg) {
  return 1 / (1 + (Mg / 3.57) * Math.exp(-0.062 * V));
}

export function createSynapse(opts = {}) {
  const P = Object.assign({}, SYNAPSE, opts);
  const S = { V: -65, gA: 0, gN: 0, gG: 0, gB: 0, t: 0 };

  function stimulate(kind = 'ampa', weight = 1) {
    if (kind === 'ampa') S.gA += weight;
    else if (kind === 'nmda') S.gN += weight;
    else if (kind === 'gaba') S.gG += weight;
    else S.gB += weight;
  }

  function step(dt = P.dt) {
    const V = S.V;
    const INa = P.gAMPA * S.gA * (V - P.E_AMPA)
      + P.gNMDA * S.gN * nmdaBlock(V, P.Mg) * (V - P.E_NMDA)
      + P.gGABA * S.gG * (V - P.E_GABA)
      + P.gGABAB * S.gB * (V - P.E_K);
    S.V += dt * (-INa) / P.C_m;
    S.gA *= Math.exp(-dt / P.tauAMPA);
    S.gN *= Math.exp(-dt / P.tauNMDA);
    S.gG *= Math.exp(-dt / P.tauGABA);
    S.gB *= Math.exp(-dt / P.tauGABAB);
    S.t += dt;
    if (!Number.isFinite(S.V)) S.V = -65;
    return S.V;
  }

  function run(ms, dt = P.dt) {
    const n = Math.round(ms / dt);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = step(dt);
    return out;
  }

  return { P, S, stimulate, step, run };
}

export default { SYNAPSE, nmdaBlock, createSynapse };
