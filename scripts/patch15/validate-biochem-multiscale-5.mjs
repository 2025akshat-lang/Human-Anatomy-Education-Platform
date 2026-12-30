/* Headless validation for the five transport / kinetics / metabolic / multiscale engines.
   Run: node scripts/patch15/validate-biochem-multiscale-5.mjs */
import { createGasExchange } from '../../public/js/function/patch15/pulmonary-gas-exchange-engine.js';
import { allostericL, p50, peakHill, mwcY } from '../../public/js/function/patch15/oxygen-hb-engine.js';
import { mmStep, mmTotalE, gkHillCoefficient, selkovStep, selkovFixedPoint } from '../../public/js/function/patch15/enzyme-network-engine.js';
import { buildStoichiometry, fba, REACTIONS, METABOLITES } from '../../public/js/function/patch15/metabolic-flux-engine.js';
import { toggleRun, toggleStep, repressilatorRun, cfflPulse, createPromoterSSA, mulberry32 } from '../../public/js/function/patch15/multiscale-grn-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. pulmonary gas exchange ---------------------------------------------- */
{
  const rest = createGasExchange({ shunt: 0.02 });
  check('Gas exchange: healthy rest P_aO2 in 85–105 mmHg', rest.P_aO2 >= 85 && rest.P_aO2 <= 105, rest.P_aO2.toFixed(1));
  check('Gas exchange: healthy rest S_aO2 > 95%', rest.S_aO2 > 0.95, (rest.S_aO2 * 100).toFixed(1) + '%');

  const shunts = [0.02, 0.05, 0.10, 0.20];
  const pa = shunts.map((s) => createGasExchange({ shunt: s }).P_aO2);
  const aa = shunts.map((s) => createGasExchange({ shunt: s }).AaGrad);
  let mono = true;
  for (let i = 1; i < pa.length; i++) if (!(pa[i] < pa[i - 1])) mono = false;
  let widen = true;
  for (let i = 1; i < aa.length; i++) if (!(aa[i] > aa[i - 1])) widen = false;
  check('Gas exchange: rising shunt lowers P_aO2 monotonically', mono, pa.map((x) => x.toFixed(1)).join(' -> '));
  check('Gas exchange: rising shunt widens the A–a gradient', widen, aa.map((x) => x.toFixed(1)).join(' -> '));
}

/* 2. oxygen–haemoglobin ---------------------------------------------------- */
{
  const L = allostericL(7.4, 40, 4.65, 37);
  const P50 = p50(L);
  check('O2–Hb: baseline P50 in 25–28.5 mmHg', P50 >= 25 && P50 <= 28.5, P50.toFixed(2));
  const ph = peakHill(L);
  check('O2–Hb: peak Hill coefficient > 2.4', ph.nH > 2.4, ph.nH.toFixed(2));
  const P50acid = p50(allostericL(7.2, 40, 4.65, 37));
  check('O2–Hb: Bohr effect — pH 7.4 -> 7.2 shifts P50 right', P50acid > P50, `${P50.toFixed(2)} -> ${P50acid.toFixed(2)}`);
  check('O2–Hb: S(P50) = 0.5', Math.abs(mwcY(P50, L) - 0.5) < 1e-3, mwcY(P50, L).toFixed(4));
}

/* 3. enzyme network -------------------------------------------------------- */
{
  let st = { E: 1, S: 10, ES: 0, EP: 0, P: 0 };
  const E0 = mmTotalE(st);
  let drift = 0;
  for (let k = 0; k < 20000; k++) { st = mmStep(st, 0.001); drift = Math.max(drift, Math.abs(mmTotalE(st) - E0) / E0); }
  check('Enzyme: total enzyme moiety conserved (relative drift < 1e-9)', drift < 1e-9, drift.toExponential(2));
  const nH = gkHillCoefficient();
  check('Enzyme: Goldbeter–Koshland switch n_H,eff > 3', nH > 3, nH.toFixed(1));

  const fp = selkovFixedPoint(0.08, 0.6);
  const s = { x: fp.x * 1.05, y: fp.y * 0.95 };
  let mn = 1e9, mx = -1e9;
  for (let k = 0; k < 200000; k++) { selkovStep(s, 0.01, 0.08, 0.6); if (k > 50000) { mn = Math.min(mn, s.x); mx = Math.max(mx, s.x); } }
  check("Enzyme: Sel'kov oscillator sustains a limit cycle", (mx - mn) > 0.2, `x ${mn.toFixed(2)}..${mx.toFixed(2)}`);
}

/* 4. metabolic flux -------------------------------------------------------- */
{
  const S = buildStoichiometry();
  const R = REACTIONS.length;
  const rev = new Set(['PGI', 'MDH', 'FUM', 'ACO']);
  const vmin = new Array(R).fill(0), vmax = new Array(R).fill(1000);
  for (const rx of rev) vmin[REACTIONS.indexOf(rx)] = -1000;
  vmax[REACTIONS.indexOf('HK')] = 10;
  vmax[REACTIONS.indexOf('OXPHOS')] = 100;
  const aer = fba(S, { vmin, vmax });
  check('FBA: ||S v||_inf < 1e-8', aer.residual < 1e-8, aer.residual.toExponential(2));
  let boundsOk = true;
  for (let j = 0; j < R; j++) if (aer.v[j] < vmin[j] - 1e-7 || aer.v[j] > vmax[j] + 1e-7) boundsOk = false;
  check('FBA: all flux bounds respected', boundsOk, 'ok');

  const vmax2 = vmax.slice(); vmax2[REACTIONS.indexOf('OXPHOS')] = 0;
  const ana = fba(S, { vmin, vmax: vmax2 });
  const atpA = aer.v[REACTIONS.indexOf('ATPase')], atpB = ana.v[REACTIONS.indexOf('ATPase')];
  const lacA = aer.v[REACTIONS.indexOf('LAC_ex')], lacB = ana.v[REACTIONS.indexOf('LAC_ex')];
  check('FBA: cutting O2 drops the ATP yield', atpB < atpA, `${atpA.toFixed(1)} -> ${atpB.toFixed(1)}`);
  check('FBA: cutting O2 raises lactate secretion', lacB > lacA, `${lacA.toFixed(1)} -> ${lacB.toFixed(1)}`);
}

/* 5. multiscale GRN -------------------------------------------------------- */
{
  const a = toggleRun(5, 0.1), b = toggleRun(0.1, 5);
  check('GRN: deterministic toggle switch has two stable attractors',
    a.u > 3 * a.v && b.v > 3 * b.u, `(${a.u.toFixed(1)},${a.v.toFixed(1)}) vs (${b.u.toFixed(1)},${b.v.toFixed(1)})`);

  /* stochastic toggle: Euler–Maruyama noise from two initial states */
  const rng = mulberry32(7);
  const stoch = (u0, v0) => {
    let u = u0, v = v0;
    for (let k = 0; k < 40000; k++) {
      [u, v] = toggleStep(u, v, 0.01);
      u = Math.max(1e-6, u + 0.05 * Math.sqrt(0.01) * (rng() * 2 - 1));
      v = Math.max(1e-6, v + 0.05 * Math.sqrt(0.01) * (rng() * 2 - 1));
    }
    return { u, v };
  };
  const sa = stoch(5, 0.1), sb = stoch(0.1, 5);
  check('GRN: stochastic toggle switch keeps the two attractors',
    sa.u > 2 * sa.v && sb.v > 2 * sb.u, `(${sa.u.toFixed(1)},${sa.v.toFixed(1)}) vs (${sb.u.toFixed(1)},${sb.v.toFixed(1)})`);

  const rep = repressilatorRun(20000, 0.01);
  const p = rep.protein;
  const peaks = [];
  for (let i = 1; i < p.length - 1; i++) if (p[i] > p[i - 1] && p[i] >= p[i + 1] && p[i] > 1.2) peaks.push(i);
  check('GRN: repressilator oscillates', (Math.max(...p) - Math.min(...p)) > 0.5 && peaks.length >= 2,
    `range ${Math.min(...p).toFixed(2)}..${Math.max(...p).toFixed(2)}, peaks ${peaks.length}`);

  /* sequential phase order: each gene peaks after the previous one */
  let seqOk = true;
  const pidx = peaks.slice(0, 3);
  if (pidx.length === 3) seqOk = pidx[0] < pidx[1] && pidx[1] < pidx[2];
  check('GRN: repressilator peaks in sequential phase order', seqOk, pidx.join(', '));

  const brief = cfflPulse(1, 200, 0.01), sustained = cfflPulse(100, 200, 0.01);
  check('GRN: C1-FFL rejects a brief pulse but activates on a sustained cue',
    brief.wMax < 0.25 * sustained.wMax, `wMax ${brief.wMax.toFixed(4)} vs ${sustained.wMax.toFixed(4)}`);

  const ssa = createPromoterSSA({ seed: 11 });
  for (let k = 0; k < 20000; k++) ssa.step();
  const fano = ssa.fano();
  check('GRN: promoter SSA produces bursty (Fano > 1) mRNA', fano > 1, fano.toFixed(2));
}

/* report ------------------------------------------------------------------- */
let failed = 0;
console.log('Validation — pulmonary gas exchange, O2–Hb, enzyme network, metabolic flux, multiscale GRN');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
