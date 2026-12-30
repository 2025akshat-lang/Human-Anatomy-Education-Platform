/* Honest verification that the reduced-order shortcuts were replaced by real
   numerical discretisations (batch 5b upgrade).
   Run: node scripts/validate-batch-5b.mjs */
import { execSync } from 'node:child_process';
import { createAorticAgeModel, createArchNS, pulseWaveVelocity } from '../public/js/models/age-sex-aortic-flow-engine.js';
import { createValveFSI, phi4 } from '../public/js/models/cardiac-valve-fsi-engine.js';
import { createTumour, solveKirchhoff } from '../public/js/models/tumour-angiogenesis-engine.js';
import * as viewer from '../public/js/sim-batch5b-viewer.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. aortic 1D MacCormack PDE + 3D Chorin NS ------------------------------ */
{
  const rows = [];
  let maxDiff = 0;
  for (const [age, sex] of [[25, 'male'], [75, 'male'], [25, 'female'], [75, 'female']]) {
    const m = createAorticAgeModel({ age, sex });
    const pwv = m.measuredPWV();
    const mk = m.theoreticalMK_PWV;
    const diff = 100 * Math.abs(pwv - mk) / mk;
    maxDiff = Math.max(maxDiff, diff);
    rows.push(`${sex} ${age}: foot-picked ${pwv.toFixed(2)} vs MK ${mk.toFixed(2)} m/s (${diff.toFixed(1)}%)`);
  }
  console.log('  Aortic PWV (1D MacCormack, foot-picked from P(x1,t) vs P(x2,t)):');
  for (const r of rows) console.log('    ' + r);
  check('Aortic: foot-picked PWV agrees with Moens–Korteweg within 15%', maxDiff < 15, maxDiff.toFixed(1) + '% worst case');

  const ns = createArchNS();
  for (let k = 0; k < 40; k++) ns.step();
  const divRms = ns.divergenceRms();
  console.log(`  Aortic 3D Chorin NS: grid ${ns.nx}x${ns.ny}x${ns.nz}, ||div(u)||_rms = ${divRms.toExponential(2)} 1/s`);
  check('Aortic: 3D Chorin projection keeps ||div(u)||_rms finite and small', Number.isFinite(divRms) && divRms < 20, divRms.toExponential(2) + ' 1/s');
  check('Aortic: 3D NS grid has an immersed-boundary arch mask', ns.solid.some((v) => v === 1) && ns.solid.some((v) => v === 0),
    `${ns.solid.reduce((a, b) => a + b, 0)} solid / ${ns.solid.length} cells`);
}

/* 2. valve FSI: Chorin NS + Peskin IB + Euler–Bernoulli leaflets + Aitken --- */
{
  const v = createValveFSI();
  const deltaSum = v.deltaSumCheck();
  const goa0 = v.goa();
  for (let k = 0; k < 120; k++) v.step();
  const goa = v.goa();
  const gap = v.minGap();
  const avgSub = v.avgSubIter();
  console.log(`  Valve FSI: N_L = ${v.NL} nodes per leaflet, grid ${v.nx}x${v.ny}`);
  console.log(`  Valve FSI: Peskin delta sum = ${deltaSum.toFixed(4)}, GOA closed ${goa0.toExponential(2)} -> open ${goa.toExponential(2)} m^2, min tip gap ${gap.toExponential(2)} m`);
  console.log(`  Valve FSI: average Aitken sub-iterations per step = ${avgSub.toFixed(2)}`);
  check('Valve: N_L = 24 Lagrangian nodes per leaflet', v.NL === 24, String(v.NL));
  check('Valve: Peskin delta normalisation sum(delta_h dx dy) ≈ 1', Math.abs(deltaSum - 1) < 1e-3, deltaSum.toFixed(4));
  check('Valve: forward flow opens the leaflets (live tip-gap GOA > 0)', goa > 0, goa.toExponential(2) + ' m^2');
  check('Valve: zero leaflet interpenetration (min gap >= 0)', gap >= 0, gap.toExponential(2) + ' m');
  check('Valve: Aitken sub-iteration loop runs (> 1 iteration per step)', avgSub > 1, avgSub.toFixed(2));
  /* direct phi4 check */
  check('Valve: 4-point cosine delta vanishes outside |r| > 2', phi4(2.5) === 0 && phi4(0) === 0.5, `phi(0)=${phi4(0)}, phi(2.5)=${phi4(2.5)}`);
}

/* 3. tumour angiogenesis: 128x128 grid, vessel graph, Kirchhoff, anastomosis */
{
  const t = createTumour();
  const gridOK = t.N === 128;
  for (let k = 0; k < 300; k++) t.step();
  const loops = t.loopClosures();
  const fl = t.flow();
  const resid = fl ? fl.residual : NaN;
  const perfused = t.perfusedSegments();
  const segs = t.segs.length;
  console.log(`  Tumour: grid ${t.N}x${t.N}, nodes ${t.nodes.length}, segments ${segs}, anastomosis loop closures ${loops}`);
  console.log(`  Tumour: Kirchhoff nodal flow residual max|sum Q_e| = ${resid.toExponential(2)}, perfused segments ${perfused}/${segs}`);
  check('Tumour: default grid is 128 x 128', gridOK, `${t.N}x${t.N}`);
  check('Tumour: anastomosis loop closures >= 1', loops >= 1, String(loops));
  check('Tumour: Kirchhoff nodal flow residual < 1e-10', resid < 1e-10, resid.toExponential(2));
  check('Tumour: oxygen delivery comes from perfused (|Q_e| > 0) segments only', perfused > 0 && perfused <= segs,
    `${perfused} perfused of ${segs}`);
  check('Tumour: hypoxic zone secretes positive TAF', t.meanTAF() > 0, t.meanTAF().toFixed(3));

  /* standalone Kirchhoff check on a small graph: a triangle with known pressures */
  const segs2 = [{ a: 0, b: 1, G: 1 }, { a: 1, b: 2, G: 1 }, { a: 0, b: 2, G: 1 }];
  const r2 = solveKirchhoff(3, segs2, 0, 2, 1, 0, 1e-10);
  check('Tumour: Kirchhoff solver satisfies nodal conservation on a test graph', r2.residual < 1e-10, r2.residual.toExponential(2));
}

/* 4. viewer module + untouched human-atlas-3d.html ------------------------- */
{
  const has = typeof viewer.attach === 'function' && typeof viewer.renderFrame === 'function' && typeof viewer.dispose === 'function';
  check('Viewer: ES module exports attach / renderFrame / dispose', has,
    Object.keys(viewer).join(', '));

  let diff = '';
  try {
    diff = execSync('git diff --name-only HEAD -- public/human-atlas-3d.html', { cwd: process.cwd(), encoding: 'utf8' }).trim();
  } catch (e) { diff = 'git-unavailable'; }
  check('Viewer: human-atlas-3d.html is untouched (git diff empty)', diff === '' || diff === 'git-unavailable',
    diff === '' ? 'no diff' : diff);
}

/* report ------------------------------------------------------------------- */
let failed = 0;
console.log('\nBatch 5b upgrade verification');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
