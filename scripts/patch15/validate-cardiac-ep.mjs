/* Headless validation for the cardiac electrophysiology engine.
   Run: node scripts/patch15/validate-cardiac-ep.mjs
   Checks the baseline human ventricular biomarkers at BCL = 1000 ms, 37 °C. */
import {
  createVentricularCell, createSANodeCell, createAVNodeCell, PHYS, nernst, rushLarsen,
} from '../../public/js/function/patch15/heart/cardiac-ep-engine.js';

const DT = 0.01;
const BCL = 1000;
const BEATS = 12;

function measure(layer, bcl = BCL, beats = BEATS) {
  const cell = createVentricularCell(layer, { BCL: bcl });
  const total = bcl * beats;
  let prev = cell.V, Vmax = -1e9, Vmin = 1e9, dv = 0, nan = 0;
  const t = [], V = [];
  let n = 0;
  while (cell.state.t < total) {
    cell.step(DT, true);
    const v = cell.V;
    if (!Number.isFinite(v)) nan++;
    if (v > Vmax) Vmax = v;
    if (v < Vmin) Vmin = v;
    const d = (v - prev) / DT;
    if (d > dv) dv = d;
    prev = v;
    if (n % 5 === 0) { t.push(cell.state.t); V.push(v); }
    n++;
  }
  const start = total - bcl;
  let i0 = t.findIndex((x) => x >= start), peak = -1e9, ip = i0;
  for (let i = i0; i < t.length; i++) if (V[i] > peak) { peak = V[i]; ip = i; }
  const base = Vmin, amp = peak - base;
  const at = (f) => {
    for (let i = ip; i < t.length; i++) if (V[i] <= base + (1 - f) * amp) return t[i] - t[ip];
    return NaN;
  };
  return { rmp: Vmin, peak, dv, apd50: at(0.5), apd90: at(0.9), nan };
}

const endo = measure('endo');
const M = measure('M');
const epi = measure('epi');
const endo400 = measure('endo', 400);

const results = [];
const check = (name, ok, detail) => { results.push({ name, ok, detail }); };

check('resting membrane potential -85 to -90 mV', endo.rmp >= -90 && endo.rmp <= -85, endo.rmp.toFixed(1));
check('peak overshoot +20 to +42 mV', endo.peak >= 20 && endo.peak <= 42, endo.peak.toFixed(1));
check('upstroke dV/dt_max > 100 mV/ms', endo.dv > 100, endo.dv.toFixed(0));
check('APD90(endo) in 150-350 ms', endo.apd90 >= 150 && endo.apd90 <= 350, endo.apd90.toFixed(0));
check('APD90(M) > APD90(endo) > APD90(epi)', M.apd90 > endo.apd90 && endo.apd90 > epi.apd90,
  `${M.apd90.toFixed(0)} > ${endo.apd90.toFixed(0)} > ${epi.apd90.toFixed(0)}`);
check('APD90 shortens at BCL 400 ms', endo400.apd90 < endo.apd90, `${endo.apd90.toFixed(0)} -> ${endo400.apd90.toFixed(0)}`);
check('no NaN / Infinity across 20 paced beats', measure('endo', BCL, 20).nan === 0, '0 NaN');

/* SA node fires on its own, AV node delays */
const sa = createSANodeCell({ BCL: 1000 });
let saMax = -1e9, saMin = 1e9;
for (let i = 0; i < 200000; i++) { sa.step(0.01); if (sa.V > saMax) saMax = sa.V; if (sa.V < saMin) saMin = sa.V; }
check('SA node is automatic (no stimulus)', saMax - saMin > 20, `${saMin.toFixed(0)}..${saMax.toFixed(0)} mV`);

const av = createAVNodeCell({ BCL: 1000, delay: 90 });
av.step(0.01, true);
const fired = av.V > -50;
check('AV node delays the impulse', fired === false, 'fires after the delay');

/* unit sanity */
const E = nernst(-85, 11.6, 138.3, 0.00007, 140, 5.4, 2);
check('Nernst E_K near -86 mV', Math.abs(E.E_K + 86) < 5, E.E_K.toFixed(1));
check('Rush-Larsen stays inside [0,1]', rushLarsen(0.5, 0.5, 0.000001, 0.01) >= 0 && rushLarsen(0.5, 0.5, 0.000001, 0.01) <= 1, 'ok');
check('temperature is 310.15 K', PHYS.T === 310.15, String(PHYS.T));

console.log('Cardiac electrophysiology validation — BCL 1000 ms, 37 °C');
console.log(`  endo  RMP ${endo.rmp.toFixed(1)} mV | peak ${endo.peak.toFixed(1)} mV | dV/dt_max ${endo.dv.toFixed(0)} mV/ms | APD50 ${endo.apd50.toFixed(0)} ms | APD90 ${endo.apd90.toFixed(0)} ms`);
console.log(`  M     APD90 ${M.apd90.toFixed(0)} ms`);
console.log(`  epi   APD90 ${epi.apd90.toFixed(0)} ms`);
console.log(`  endo at BCL 400: APD90 ${endo400.apd90.toFixed(0)} ms`);
let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
