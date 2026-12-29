/* Human Atlas — renin–angiotensin–aldosterone system model (educational only).

   Slow endocrine–renal ODE model. Time in hours; concentrations in pM;
   pressure in mmHg; sodium in mEq; volume in L.
   State: PRC (plasma renin concentration), AngI, AngII, Aldo, ECF_V, Na_ex,
   MAP (mean arterial pressure).
 */

export const RAAS = {
  k_ren: 2.0, k_ren0: 0.4, P_set: 97, n_ren: 3, K_ren: 8,
  k_ACE: 0.9, k_AngI_deg: 0.25,
  k_AngII_deg: 0.6,
  k_aldo_base: 0.3, k_aldo_AngII: 1.5, k_aldo_K: 0.5, k_aldo_deg: 0.8,
  K_aldo: 5, K_K: 1.0, K_ext: 4.0,
  Na_in: 150,                 // mmol/day
  k_na_ex: 0.01, k_press: 0.6,
  Na0: 2800, ECF0: 14.0, MAP0: 95,
  k_na_excr: 0.004, k_ecf: 0.02,
};

const hill = (x, K, n) => Math.pow(x, n) / (Math.pow(K, n) + Math.pow(x, n));

export function createRAAS(opts = {}) {
  const P = Object.assign({}, RAAS, opts);
  const dt = opts.dt ?? 0.01;    // hours
  const S = { PRC: 1.0, AngI: 1.0, AngII: 1.0, Aldo: 1.0, ECF_V: P.ECF0, Na_ex: P.Na0, MAP: P.MAP0, t: 0 };
  const hist = { t: [], PRC: [], AngI: [], AngII: [], Aldo: [], MAP: [], Na: [] };

  function step(o = {}) {
    const aceScale = o.aceScale ?? P.aceScale ?? 1;
    const at1 = o.at1Scale ?? 1;
    const reninInhib = o.reninInhib ?? 1;      // renin inhibition scaling (0.5 = 50% block)
    const NaIn = o.NaIn ?? P.Na_in;
    const RPP = o.RPP ?? S.MAP;                 // renal perfusion pressure

    /* renin release: suppressed by high perfusion pressure (steep negative Hill) */
    const reninDrive = 1 / (1 + Math.pow(Math.max(RPP, 1) / P.P_set, P.n_ren));
    const PRC_new = P.k_ren0 + P.k_ren * reninDrive;

    const kACE = P.k_ACE * aceScale;
    const dAngI = P.k_ren * (PRC_new * reninInhib) - (kACE + P.k_AngI_deg) * S.AngI;
    const dAngII = kACE * S.AngI - P.k_AngII_deg * S.AngII;

    /* aldosterone: baseline + AngII (AT1) + potassium */
    const aldoDrive = P.k_aldo_base + P.k_aldo_AngII * at1 * hill(S.AngII, P.K_aldo, 2) + P.k_aldo_K * hill(P.K_ext ?? 4.0, P.K_K, 2);
    const dAldo = aldoDrive - P.k_aldo_deg * S.Aldo;

    /* pressure–natriuresis: sodium excretion rises with MAP and with aldosterone */
    const excrete = P.k_na_excr * Math.max(S.Na_ex - 2200, 0) * (1 + 0.5 * (S.MAP - P.P_set) / P.P_set) * (1 + 0.4 * S.Aldo);
    const dNa = NaIn / 24 - excrete;
    const dECF = (dNa / 140) * 0.25;            // 140 mmol/L Na -> volume
    const dMAP = P.k_press * (S.ECF_V - P.ECF0) + 0.15 * (S.AngII - 1) - 0.1 * (S.MAP - P.MAP0);

    S.PRC = Math.max(1e-6, S.PRC + dt * (PRC_new * reninInhib - S.PRC) / 0.5);
    S.AngI = Math.max(1e-6, S.AngI + dt * dAngI);
    S.AngII = Math.max(1e-6, S.AngII + dt * dAngII);
    S.Aldo = Math.max(1e-6, S.Aldo + dt * dAldo);
    S.Na_ex = Math.max(1500, S.Na_ex + dt * dNa);
    S.ECF_V = Math.max(5, S.ECF_V + dt * dECF);
    S.MAP = Math.max(40, Math.min(200, S.MAP + dt * dMAP));
    for (const k of ['PRC', 'AngI', 'AngII', 'Aldo', 'Na_ex', 'ECF_V', 'MAP']) if (!Number.isFinite(S[k])) S[k] = 1;
    S.t += dt;
    hist.t.push(S.t); hist.PRC.push(S.PRC); hist.AngI.push(S.AngI); hist.AngII.push(S.AngII);
    hist.Aldo.push(S.Aldo); hist.MAP.push(S.MAP); hist.Na.push(S.Na_ex);
    return S;
  }

  return { S, step, hist, P, dt, t: () => S.t };
}

export default { RAAS, createRAAS };
