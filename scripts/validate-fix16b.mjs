/* Validation for fix-pass 2b: item 7 (aortic masked Poisson) and item 2 (capillary glycocalyx). */
import { createArchNS, createAorticAgeModel } from '../public/js/models/age-sex-aortic-flow-engine.js';
import { createCapillary, phi4 } from '../public/js/models/capillary-microcirculation-cfd-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* item 7 */
{
  const ns = createArchNS();
  for (let k = 0; k < 40; k++) ns.step();
  const div = ns.divergenceRms();
  console.log(`  Aortic 3D NS: ${ns.nx}x${ns.ny}x${ns.nz}, ||div(u)||_rms over ALL fluid cells = ${div.toExponential(2)} 1/s`);
  check('Aortic: ||div(u)||_rms over all fluid cells (wall-adjacent included) < 0.5 1/s', div < 0.5, div.toExponential(2) + ' 1/s');
  let worst = 0;
  for (const [age, sex] of [[25, 'male'], [75, 'male'], [25, 'female'], [75, 'female']]) {
    const m = createAorticAgeModel({ age, sex });
    const pwv = m.measuredPWV(), mk = m.theoreticalMK_PWV;
    worst = Math.max(worst, 100 * Math.abs(pwv - mk) / mk);
  }
  check('Aortic: foot-picked PWV still within 15% of Moens–Korteweg', worst < 15, worst.toFixed(1) + '%');
}

/* item 2 */
{
  const c = createCapillary();
  c.step(300);
  const h = c.hematocrit();
  const cfl = c.cellFreeLayer();
  console.log(`  Capillary: cell-free layer ${cfl.toFixed(2)} um, H_T ${h.HT.toFixed(3)}, H_D ${h.HD.toFixed(3)}`);
  check('Capillary: positive cell-free layer (CFL > 0 um)', cfl > 0, cfl.toFixed(2) + ' um');
  check('Capillary: H_T <= H_D', h.HT <= h.HD, `${h.HT.toFixed(3)} <= ${h.HD.toFixed(3)}`);
  let s = 0; const X = 13.37, Y = 21.61;
  for (let jj = 19; jj <= 24; jj++) for (let ii = 11; ii <= 16; ii++) s += phi4(ii - X) * phi4(jj - Y);
  check('Capillary: Peskin delta normalisation sum ≈ 1', Math.abs(s - 1) < 1e-3, s.toFixed(4));
}

let failed = 0;
for (const r of results) { if (!r.ok) failed++; console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`); }
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
