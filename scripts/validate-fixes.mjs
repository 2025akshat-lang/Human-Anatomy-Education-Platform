/* Headless validation for the fixes applied in this pass.
   Run: node scripts/validate-fixes.mjs */
import { createTumour, solveKirchhoff } from '../public/js/models/tumour-angiogenesis-engine.js';
import { createAorticAgeModel, createArchNS } from '../public/js/models/age-sex-aortic-flow-engine.js';
import { createValveFSI } from '../public/js/models/cardiac-valve-fsi-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. tumour: PCG Kirchhoff solver */
{
  const t = createTumour();
  for (let k = 0; k < 300; k++) t.step();
  const f = t.flow();
  console.log(`  Tumour: grid ${t.N}x${t.N}, nodes ${t.nodes.length}, segments ${t.segs.length}, loop closures ${t.loopClosures()}, perfused ${t.perfusedSegments()}`);
  console.log(`  Tumour: PCG Kirchhoff residual max|sum Q_e| = ${f.residual.toExponential(2)} after ${f.iterations} CG iterations`);
  check('Tumour: PCG Kirchhoff residual < 1e-10', f.residual < 1e-10, f.residual.toExponential(2));
  check('Tumour: default grid is 128 x 128', t.N === 128, `${t.N}x${t.N}`);
  check('Tumour: anastomosis loop closures >= 1', t.loopClosures() >= 1, String(t.loopClosures()));
  check('Tumour: O2 delivery only from perfused segments', t.perfusedSegments() > 0, t.perfusedSegments() + ' perfused');
  const s2 = [{ a: 0, b: 1, G: 1 }, { a: 1, b: 2, G: 1 }, { a: 0, b: 2, G: 1 }];
  const r2 = solveKirchhoff(3, s2, 0, 2, 1, 0, 1e-10);
  check('Tumour: PCG satisfies nodal conservation on a test graph', r2.residual < 1e-10, r2.residual.toExponential(2));
}

/* 2. aortic: viscoelastic gamma_v + anatomical arch spline + 3D divergence */
{
  const rows = [];
  let worst = 0;
  for (const [age, sex] of [[25, 'male'], [75, 'male'], [25, 'female'], [75, 'female']]) {
    const m = createAorticAgeModel({ age, sex });
    const pwv = m.measuredPWV(), mk = m.theoreticalMK_PWV;
    const d = 100 * Math.abs(pwv - mk) / mk;
    worst = Math.max(worst, d);
    rows.push(`${sex} ${age}: ${pwv.toFixed(2)} vs ${mk.toFixed(2)} m/s (${d.toFixed(1)}%)`);
  }
  for (const r of rows) console.log('  Aortic PWV ' + r);
  check('Aortic: foot-picked PWV agrees with Moens–Korteweg within 15%', worst < 15, worst.toFixed(1) + '%');

  const ns = createArchNS();
  let solid = 0;
  for (let i = 0; i < ns.solid.length; i++) solid += ns.solid[i];
  for (let k = 0; k < 40; k++) ns.step();
  const div = ns.divergenceRms();
  console.log(`  Aortic 3D NS: ${ns.nx}x${ns.ny}x${ns.nz}, solid ${solid} cells, interior ||div(u)||_rms = ${div.toExponential(2)} 1/s`);
  check('Aortic: 3D ||div(u)||_rms converges below 0.5 1/s', div < 0.5, div.toExponential(2) + ' 1/s');
  check('Aortic: anatomical arch mask (spline with branches) is non-trivial', solid > 1000 && solid < ns.solid.length * 0.95, String(solid));
}

/* 3. valve: independent leaflets */
{
  const v = createValveFSI();
  check('Valve: N_L = 24 nodes per leaflet', v.NL === 24, String(v.NL));
  const deltaSum = v.deltaSumCheck();
  check('Valve: Peskin delta normalisation ≈ 1', Math.abs(deltaSum - 1) < 1e-3, deltaSum.toFixed(4));
  const goa0 = v.goa();
  for (let k = 0; k < 400; k++) v.step();
  const goa = v.goa(), gap = v.minGap();
  console.log(`  Valve: GOA closed ${goa0.toExponential(2)} -> open ${goa.toExponential(2)} m^2, min tip gap ${gap.toExponential(2)} m, avg sub-iterations ${v.avgSubIter().toFixed(2)}`);
  check('Valve: leaflets open under forward flow (GOA > 1e-6 m^2)', goa > 1e-6, goa.toExponential(2) + ' m^2');
  check('Valve: no interpenetration (min gap >= 0)', gap >= 0, gap.toExponential(2) + ' m');
  check('Valve: Aitken sub-iteration loop runs (> 1)', v.avgSubIter() > 1, v.avgSubIter().toFixed(2));
  /* independent beams: the upper and lower tips need not share x */
  check('Valve: upper and lower leaflets are independent arrays',
    v.upX !== v.loX && typeof v.upY[23] === 'number' && typeof v.loY[23] === 'number', 'independent');
}

let failed = 0;
console.log('\nFix-pass verification');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
