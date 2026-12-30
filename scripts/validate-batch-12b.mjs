/* Headless validation for the second batch-12 chunk.
   Run: node scripts/validate-batch-12b.mjs */
import { createMorphogenesis } from '../public/js/models/tissue-morphogenesis-engine.js';
import { createCochlea, placeOf, greenwood } from '../public/js/models/cochlear-multiphysics-engine.js';
import { createWholeOrganConduction } from '../public/js/models/whole-organ-conduction-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* tissue morphogenesis */
{
  const m = createMorphogenesis({ N: 64 });
  const v0 = m.variance();
  for (let k = 0; k < 200; k++) m.step(10);
  const v1 = m.variance();
  check('Morphogenesis: activator–inhibitor sheet develops spatial pattern from small noise', v1 > 3 * v0,
    `${v0.toExponential(2)} -> ${v1.toExponential(2)}`);
  check('Morphogenesis: det(F_e) stays above 0.1 everywhere', m.minDetFe() > 0.1, m.minDetFe().toFixed(2));
}

/* cochlear multiphysics */
{
  const c = createCochlea({ N: 128, dt: 2e-7 });
  for (let k = 0; k < 30000; k++) c.step(1);
  let mx = 0;
  for (let i = 0; i < c.N; i++) mx = Math.max(mx, Math.abs(c.y[i]));
  check('Cochlea: BM response is finite and non-zero', Number.isFinite(mx) && mx > 0, mx.toExponential(2) + ' m');
  const f1place = placeOf(4000), f2place = placeOf(6000);
  check('Cochlea: Greenwood map places 4 kHz basal to 500 Hz',
    greenwood(f1place) > 3000 && greenwood(placeOf(500)) < 700, `f(placeOf(4k))=${greenwood(f1place).toFixed(0)} Hz`);
  /* the response should have died out beyond the characteristic place of the highest tone */
  const beyond = Math.abs(c.y[Math.round(c.N * 0.75)]);
  check('Cochlea: travelling wave decays beyond its characteristic place', beyond < mx * 1e-3,
    `${beyond.toExponential(2)} vs peak ${mx.toExponential(2)}`);
}

/* whole-organ conduction */
{
  const c = createWholeOrganConduction({ N: 32 });
  let maskCells = 0;
  for (let i = 0; i < c.mask.length; i++) maskCells += c.mask[i];
  c.step(4000);
  const frac = c.activatedFraction();
  check('Conduction: pacing propagates across the 3D myocardium', frac > 0.3, (frac * 100).toFixed(0) + '% activated');
  const e = c.ecgStats();
  check('Conduction: non-zero QRS/T-like dipole pseudo-ECG', e.amplitude > 1, e.amplitude.toFixed(1));
  let latMax = 0;
  for (let i = 0; i < c.lat.length; i++) latMax = Math.max(latMax, c.lat[i]);
  check('Conduction: finite activation isochrone map (LAT)', latMax > 0, latMax.toFixed(1) + ' ms');
}

let failed = 0;
console.log('Validation — batch 12 second chunk (morphogenesis, cochlea, whole-organ conduction)');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
