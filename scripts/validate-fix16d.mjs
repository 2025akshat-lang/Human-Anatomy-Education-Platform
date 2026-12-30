/* Validation for fix-pass 2d: item 3 (nasal airflow stability + conditioning). */
import { createNasalAirflow } from '../public/js/models/nasal-airflow-cfd-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

const a = createNasalAirflow({ Uin: 0.6 });
for (let k = 0; k < 15; k++) a.step(100);            // 1500 steps
let umax = 0, finite = true;
for (let i = 0; i < a.u.length; i++) {
  const s = Math.hypot(a.u[i], a.v[i]);
  if (!Number.isFinite(s)) finite = false;
  if (s > umax) umax = s;
}
const div = a.getDivergenceRMS();
console.log(`  Nasal at U_in = 0.6 m/s after 1500 steps: max|u| ${umax.toFixed(2)} m/s, ||div(u)||_rms ${div.toExponential(2)} 1/s`);
check('Nasal: U_in = 0.6 m/s stays finite past 1500 steps', finite && Number.isFinite(div), `max|u| ${umax.toFixed(2)}`);
check('Nasal: divergence stays bounded', div < 100, div.toExponential(2) + ' 1/s');

const o = a.outletConditions();
console.log(`  Nasal outlet (inspired 5 C / 20% RH): T ${o.T_C.toFixed(1)} C, RH ${(o.RH * 100).toFixed(0)}%`);
check('Nasal: inspired 5 C / 20% RH air exits the nasopharynx warmer (T_out > 20 C)', o.T_C > 20, o.T_C.toFixed(1) + ' C');
check('Nasal: outlet relative humidity > 60%', o.RH > 0.6, (o.RH * 100).toFixed(0) + '%');

const narrow = createNasalAirflow({ Uin: 0.6, valveNarrow: 0.5 });
narrow.step(1500);
const dP1 = a.pressureDrop(), dP2 = narrow.pressureDrop();
console.log(`  Transnasal dP: normal valve ${dP1.toFixed(3)} Pa -> narrowed ${dP2.toFixed(3)} Pa`);
check('Nasal: narrowing the internal nasal valve increases the transnasal dP', dP2 > dP1, `${dP1.toFixed(3)} -> ${dP2.toFixed(3)} Pa`);

let failed = 0;
for (const r of results) { if (!r.ok) failed++; console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`); }
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
