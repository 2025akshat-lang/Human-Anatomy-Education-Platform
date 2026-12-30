/* Headless validation for the batch-12 engines built so far.
   Run: node scripts/validate-batch-12.mjs */
import { createSkeletalMuscle } from '../public/js/models/skeletal-muscle-engine.js';
import { createMetabolicEndocrine } from '../public/js/models/metabolic-endocrine-engine.js';
import { createFullBodyPhysiome } from '../public/js/models/full-body-physiome-engine.js';
import { createRetinalNeurovascular } from '../public/js/models/retinal-neurovascular-engine.js';
import { createCoupledRenal } from '../public/js/models/coupled-renal-filtration-engine.js';
import { createCoagulation } from '../public/js/models/coagulation-3d-rd-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* skeletal muscle */
{
  const m = createSkeletalMuscle();
  const L0 = m.P.L0;
  const fOpt = m.isometricForce(L0);
  const fAsc = m.isometricForce(0.85 * L0), fDesc = m.isometricForce(1.2 * L0);
  check('Muscle: isometric force peaks near L0', fOpt > fAsc && fOpt > fDesc,
    `${fAsc.toFixed(0)} < ${fOpt.toFixed(0)} > ${fDesc.toFixed(0)} N`);
  const c = m.concentricCurve();
  let mono = true;
  for (let i = 1; i < c.length; i++) if (c[i].F > c[i - 1].F) mono = false;
  check('Muscle: concentric force drops monotonically with shortening velocity', mono,
    `${c[0].F.toFixed(0)} -> ${c[c.length - 1].F.toFixed(0)} N`);
}

/* metabolic-endocrine */
{
  const m = createMetabolicEndocrine();
  for (let k = 0; k < 600; k++) m.step();
  const g0 = m.S.G, i0 = m.S.I, gly0 = m.S.Gly;
  m.startMeal(60);
  let pkG = 0, pkI = 0, minG = 1e9;
  for (let k = 0; k < 7200; k++) { m.step(); pkG = Math.max(pkG, m.S.G); pkI = Math.max(pkI, m.S.I); minG = Math.min(minG, m.S.G); }
  check('Metabolic: meal raises glucose and insulin', pkG > g0 && pkI > i0, `G ${g0.toFixed(2)} -> ${pkG.toFixed(2)}, I ${i0.toFixed(1)} -> ${pkI.toFixed(1)}`);
  check('Metabolic: meal increases glycogen storage', m.S.Gly > gly0, `${gly0.toFixed(0)} -> ${m.S.Gly.toFixed(0)}`);
  check('Metabolic: concentrations stay positive', minG > 0 && m.S.I > 0, `min G ${minG.toFixed(2)}`);
}

/* full-body physiome */
{
  const r = createFullBodyPhysiome(); for (let k = 0; k < 60; k++) r.step();
  const e = createFullBodyPhysiome({ exercisePower: 150 }); for (let k = 0; k < 600; k++) e.step();
  check('Physiome: exercise raises HR, CO and V_E', e.S.HR > r.S.HR && e.S.CO > r.S.CO && e.S.V_E > r.S.V_E,
    `HR ${r.S.HR.toFixed(0)}->${e.S.HR.toFixed(0)}, CO ${r.S.CO.toFixed(1)}->${e.S.CO.toFixed(1)}, V_E ${r.S.V_E.toFixed(0)}->${e.S.V_E.toFixed(0)}`);
  check('Physiome: blood volume conserved', Math.abs(e.bloodVolume() - r.bloodVolume()) / r.bloodVolume() < 1e-6,
    e.bloodVolume().toExponential(3) + ' m^3');
}

/* retinal neurovascular */
{
  const n = createRetinalNeurovascular({ flickerOn: 1 });
  for (let k = 0; k < 400; k++) n.step();
  check('Retina: flicker dilates arterioles (functional hyperaemia > 0%)', n.hyperemiaPct() > 0, n.hyperemiaPct().toFixed(1) + '%');
  const h = createRetinalNeurovascular({ flickerOn: 1, IOP: 40 });
  for (let k = 0; k < 400; k++) h.step();
  check('Retina: elevated IOP lowers ocular perfusion pressure', h.S.OPP < n.S.OPP, `${n.S.OPP.toFixed(1)} -> ${h.S.OPP.toFixed(1)} mmHg`);
}

/* coupled renal */
{
  const maps = [85, 100, 120, 140, 155];
  const auto = maps.map((M) => { const r = createCoupledRenal(); r.solve(M, true); return r.S.GFR; });
  const pass = maps.map((M) => { const r = createCoupledRenal(); r.solve(M, false); return r.S.GFR; });
  const range = (a) => (Math.max(...a) - Math.min(...a)) / a[0];
  check('Renal: autoregulated GFR is flatter across MAP 85-155 than passive', range(auto) < range(pass),
    `auto ${range(auto).toFixed(2)} < passive ${range(pass).toFixed(2)}`);
}

/* coagulation 3D */
{
  const lo = createCoagulation({ TF_patch: 0.2 }); lo.step(400);
  const hi = createCoagulation({ TF_patch: 1.0 }); hi.step(400);
  check('Coagulation: supercritical TF gives higher peak thrombin', hi.peak().thrombin > lo.peak().thrombin,
    `${lo.peak().thrombin.toExponential(2)} -> ${hi.peak().thrombin.toExponential(2)}`);
  check('Coagulation: supercritical TF gives higher fibrin', hi.peak().fibrin > lo.peak().fibrin,
    `${lo.peak().fibrin.toExponential(2)} -> ${hi.peak().fibrin.toExponential(2)}`);
}

let failed = 0;
console.log('Validation — batch 12 (partial: 6 of 12 engines built)');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
