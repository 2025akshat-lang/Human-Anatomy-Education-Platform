/* Human Atlas — calcium oscillation in cardiac cells (educational only).

   Units: t in ms, concentrations in uM (c_i bulk cytosol, c_ss dyadic subspace,
   c_jsr junctional SR, c_nsr network SR), channel states in [0, 1].

   Coupled CICR + spontaneous SR-overload oscillation model with a 4-state
   Markov RyR2 (R_closed, O_open, I_inact, RI_refr), instantaneous troponin and
   calmodulin buffering, a two-compartment SR, and electrogenic NCX driving a
   subthreshold membrane-voltage readout (DAD).
 */

export const CA = {
  V_i: 1.0, V_ss: 0.02, V_nsr: 0.06, V_jsr: 0.001,
  B_trpn: 70, K_trpn: 0.6, B_cmdn: 100, K_cmdn: 1.0,
  B_ss: 1.0, K_ss: 1.0, B_csqn: 30, K_csqn: 500,
  k_rel: 0.06, k_xfer: 2.0, Vmax_up: 0.3, K_up: 0.3,
  k_leak: 0.0002, k_tr: 0.01,
  k_NCX: 0.0015, K_ncx: 0.5, Vmax_pCa: 0.02, K_pCa: 0.2, k_Cab: 0.0001, Ca_o: 2000,
  k_open: 0.05, K_act: 0.5, k_inact: 0.08, k_ri: 0.05, k_rec: 0.02,
  k_max: 20, K_jsr: 500, h_sr: 4, k_spark: 0.00005, seed: 12345,
  dt: 0.02,
};

const betaOf = (c, B, K) => 1 / (1 + B * K / Math.pow(K + c, 2));

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createCardiacCa(opts = {}) {
  const P = Object.assign({}, CA, opts);
  const closedCell = opts.closedCell ?? false;
  const dt = opts.dt ?? P.dt;
  const rng = mulberry32(opts.seed ?? P.seed);
  const stochastic = opts.stochastic ?? true;

  const S = { c_i: 0.1, c_ss: 0.1, c_jsr: 400, c_nsr: 800, R: 0.9, O: 0.0, I: 0.05, RI: 0.05, Vm: -80 };
  const hist = { t: [], c_i: [], c_ss: [], c_jsr: [], Vm: [] };
  let t = 0;

  const betaI = (c) => 1 / (1 + P.B_trpn * P.K_trpn / Math.pow(P.K_trpn + c, 2) + P.B_cmdn * P.K_cmdn / Math.pow(P.K_cmdn + c, 2));
  const betaS = (c) => 1 / (1 + P.B_ss * P.K_ss / Math.pow(P.K_ss + c, 2));
  const betaJ = (c) => 1 / (1 + P.B_csqn * P.K_csqn / Math.pow(P.K_csqn + c, 2));

  /* Fluxes are AMOUNTS per ms (uM * volume fraction), so the four compartments
     sum to zero and total cell calcium is conserved exactly in closed-cell mode. */
  function fluxes(s) {
    const ci = Math.max(s.c_i, 1e-9), css = Math.max(s.c_ss, 1e-9);
    const cjsr = Math.max(s.c_jsr, 1e-9), cnsr = Math.max(s.c_nsr, 1e-9);
    const ksr = 1 + P.k_max / (1 + Math.pow(P.K_jsr / cjsr, P.h_sr));
    const J_rel = P.V_jsr * P.k_rel * s.O * ksr * (cjsr - css);
    const J_xfer = P.V_ss * P.k_xfer * (css - ci);
    const J_up = P.V_i * P.Vmax_up * ci * ci / (P.K_up * P.K_up + ci * ci);
    const J_leak = P.V_nsr * P.k_leak * (cnsr - ci);
    const J_tr = P.V_jsr * P.k_tr * (cnsr - cjsr);
    const J_CaL = 0;
    const J_NCX = closedCell ? 0 : P.V_i * P.k_NCX * ci * ci / (P.K_ncx * P.K_ncx + ci * ci);
    const J_pCa = closedCell ? 0 : P.V_i * P.Vmax_pCa * ci * ci / (P.K_pCa * P.K_pCa + ci * ci);
    const J_Cab = closedCell ? 0 : P.V_i * P.k_Cab * (ci - P.Ca_o);
    return { J_rel, J_xfer, J_up, J_leak, J_tr, J_CaL, J_NCX, J_pCa, J_Cab, ksr };
  }

  function deriv(s) {
    const f = fluxes(s);
    const bi = betaI(s.c_i), bss = betaS(s.c_ss), bj = betaJ(s.c_jsr);
    const dci = bi * (f.J_xfer + f.J_leak - f.J_up + f.J_NCX - f.J_pCa - f.J_Cab) / P.V_i;
    const dcss = bss * (f.J_rel - f.J_xfer - f.J_CaL) / P.V_ss;
    const dcnsr = (f.J_up - f.J_leak - f.J_tr) / P.V_nsr;
    const dcjsr = bj * (f.J_tr - f.J_rel) / P.V_jsr;
    /* RyR2 Markov chain: R -> O -> I -> RI -> R */
    const kOpen = P.k_open * f.ksr * (s.c_ss * s.c_ss) / (P.K_act * P.K_act + s.c_ss * s.c_ss);
    const dR = -kOpen * s.R + P.k_rec * s.RI;
    const dO = kOpen * s.R - P.k_inact * s.O;
    const dI = P.k_inact * s.O - P.k_ri * s.I;
    const dRI = P.k_ri * s.I - P.k_rec * s.RI;
    /* electrogenic NCX -> membrane voltage readout (DAD) */
    const dVm = (closedCell ? 0 : -f.J_NCX * 50) + (-(s.Vm + 80) * 0.01);
    return { ci: dci, css: dcss, cnsr: dcnsr, cjsr: dcjsr, R: dR, O: dO, I: dI, RI: dRI, Vm: dVm };
  }

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function step() {
    const s = S;
    const k1 = deriv(s);
    const s2 = { c_i: s.c_i + dt / 2 * k1.ci, c_ss: s.c_ss + dt / 2 * k1.css, c_nsr: s.c_nsr + dt / 2 * k1.cnsr, c_jsr: s.c_jsr + dt / 2 * k1.cjsr, R: s.R + dt / 2 * k1.R, O: s.O + dt / 2 * k1.O, I: s.I + dt / 2 * k1.I, RI: s.RI + dt / 2 * k1.RI, Vm: s.Vm + dt / 2 * k1.Vm };
    const k2 = deriv(s2);
    const s3 = { c_i: s.c_i + dt / 2 * k2.ci, c_ss: s.c_ss + dt / 2 * k2.css, c_nsr: s.c_nsr + dt / 2 * k2.cnsr, c_jsr: s.c_jsr + dt / 2 * k2.cjsr, R: s.R + dt / 2 * k2.R, O: s.O + dt / 2 * k2.O, I: s.I + dt / 2 * k2.I, RI: s.RI + dt / 2 * k2.RI, Vm: s.Vm + dt / 2 * k2.Vm };
    const k3 = deriv(s3);
    const s4 = { c_i: s.c_i + dt * k3.ci, c_ss: s.c_ss + dt * k3.css, c_nsr: s.c_nsr + dt * k3.cnsr, c_jsr: s.c_jsr + dt * k3.cjsr, R: s.R + dt * k3.R, O: s.O + dt * k3.O, I: s.I + dt * k3.I, RI: s.RI + dt * k3.RI, Vm: s.Vm + dt * k3.Vm };
    const k4 = deriv(s4);
    s.c_i = Math.max(1e-9, s.c_i + dt / 6 * (k1.ci + 2 * k2.ci + 2 * k3.ci + k4.ci));
    s.c_ss = Math.max(1e-9, s.c_ss + dt / 6 * (k1.css + 2 * k2.css + 2 * k3.css + k4.css));
    s.c_nsr = Math.max(1e-9, s.c_nsr + dt / 6 * (k1.cnsr + 2 * k2.cnsr + 2 * k3.cnsr + k4.cnsr));
    s.c_jsr = Math.max(1e-9, s.c_jsr + dt / 6 * (k1.cjsr + 2 * k2.cjsr + 2 * k3.cjsr + k4.cjsr));
    s.R = clamp(s.R + dt / 6 * (k1.R + 2 * k2.R + 2 * k3.R + k4.R), 0, 1);
    s.O = clamp(s.O + dt / 6 * (k1.O + 2 * k2.O + 2 * k3.O + k4.O), 0, 1);
    s.I = clamp(s.I + dt / 6 * (k1.I + 2 * k2.I + 2 * k3.I + k4.I), 0, 1);
    s.RI = clamp(s.RI + dt / 6 * (k1.RI + 2 * k2.RI + 2 * k3.RI + k4.RI), 0, 1);
    s.Vm = Math.max(-90, Math.min(20, s.Vm + dt / 6 * (k1.Vm + 2 * k2.Vm + 2 * k3.Vm + k4.Vm)));
    for (const k of ['c_i', 'c_ss', 'c_jsr', 'c_nsr', 'R', 'O', 'I', 'RI', 'Vm']) if (!Number.isFinite(s[k])) s[k] = 1e-9;
    /* spontaneous diastolic Ca spark: Poisson hazard steeply rising with SR load */
    if (stochastic) {
      const load = Math.pow(s.c_jsr / P.K_jsr, 4);
      const haz = P.k_spark * load * (1 - s.O) * 100;
      if (rng() < Math.min(1, haz * dt)) { s.O = Math.min(1, s.O + 0.6); s.R = Math.max(0, s.R - 0.5); }
    }
    t += dt;
    hist.t.push(t); hist.c_i.push(s.c_i); hist.c_ss.push(s.c_ss); hist.c_jsr.push(s.c_jsr); hist.Vm.push(s.Vm);
    return s;
  }

  /* total cell calcium (free + bound), in the same units as V*c */
  function totalCa() {
    const s = S;
    const boundI = P.B_trpn * s.c_i / (P.K_trpn + s.c_i) + P.B_cmdn * s.c_i / (P.K_cmdn + s.c_i);
    const boundS = P.B_ss * s.c_ss / (P.K_ss + s.c_ss);
    const boundJ = P.B_csqn * s.c_jsr / (P.K_csqn + s.c_jsr);
    return P.V_i * (s.c_i + boundI) + P.V_ss * (s.c_ss + boundS) + P.V_nsr * s.c_nsr + P.V_jsr * (s.c_jsr + boundJ);
  }

  return { S, step, hist, totalCa, t: () => t, P };
}

export default { CA, createCardiacCa };
