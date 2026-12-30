/* Headless validation for the 13-engine multiscale physiome batch.
   Run: node scripts/validate-batch-13.mjs */
import { createMultiscaleCVFSI } from '../public/js/models/multiscale-cv-fsi-engine.js';
import { createAgeSexCardiacEM, passiveStiffness } from '../public/js/models/age-sex-cardiac-em-engine.js';
import { createWholeHeartEP } from '../public/js/models/whole-heart-ep-engine.js';
import { createCerebral3DNS } from '../public/js/models/cerebral-3d-ns-engine.js';
import { createNeurovascularNVU } from '../public/js/models/neurovascular-hemodynamic-engine.js';
import { createCardiacDigitalTwin } from '../public/js/models/cardiac-digital-twin-engine.js';
import { createMyocardialDeformation } from '../public/js/models/myocardial-deformation-engine.js';
import { createPulmonaryFSI } from '../public/js/models/pulmonary-3d-fsi-engine.js';
import { createWholeBrainNetwork } from '../public/js/models/whole-brain-network-engine.js';
import { createBrainElectrodynamics } from '../public/js/models/brain-electrodynamics-engine.js';
import { createCSFBrainMechanics } from '../public/js/models/csf-brain-mechanics-engine.js';
import { createVascularWall } from '../public/js/models/vascular-wall-biomechanics-engine.js';
import { createCoronary3D } from '../public/js/models/coronary-3d-hemodynamics-engine.js';

const R = [];
const check = (name, ok, detail) => { R.push({ name, ok, detail }); console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}  [${detail}]`); };
const safe = (v) => Number.isFinite(v);

/* 1 multiscale CV FSI */
{
  const m = createMultiscaleCVFSI();
  let qmax = 0, qf = 0, n = 0;
  for (let k = 0; k < 3000; k++) { const r = m.step(); if (r.Q > 0) { qf++; qmax = Math.max(qmax, r.Q); } n++; }
  const drift = m.volumeDrift();
  console.log(`  CV-FSI volume drift ${drift.toExponential(2)}, Qmax ${(qmax * 6e7).toFixed(1)} mL/min, forward fraction ${(qf / n).toFixed(2)}`);
  check('CV-FSI: total blood volume conserved (<1e-6 relative drift)', drift < 1e-6, drift.toExponential(2));
  check('CV-FSI: pulsatile positive forward aortic flow', qmax > 0 && qf / n > 0.1, `Qmax ${(qmax * 6e7).toFixed(1)} mL/min`);
}
/* 2 age-sex cardiac EM */
{
  const f = createAgeSexCardiacEM({ age: 30, sex: 'female' }), m = createAgeSexCardiacEM({ age: 30, sex: 'male' });
  const apdF = f.runAPD(), apdM = m.runAPD();
  const s25 = passiveStiffness(25), s75 = passiveStiffness(75);
  console.log(`  APD90 female ${apdF.toFixed(1)} ms, male ${apdM.toFixed(1)} ms; stiffness age25 ${s25.toFixed(3)} -> age75 ${s75.toFixed(3)}`);
  check('Age-sex EM: female APD90 > male at matched heart rate', apdF > apdM, `${apdF.toFixed(1)} > ${apdM.toFixed(1)} ms`);
  check('Age-sex EM: passive diastolic stiffness rises from age 25 to 75', s75 > s25, `${s25.toFixed(3)} -> ${s75.toFixed(3)}`);
}
/* 3 whole-heart EP */
{
  const e = createWholeHeartEP({ N: 24, T: 250 });
  const r = e.run();
  console.log(`  whole-heart EP: ${r.nActivated} voxels activated, LAT ${r.latMin.toFixed(1)}-${r.latMax.toFixed(1)} ms, ECG max ${r.ecgMax.toExponential(2)}, purkinje ${r.purkinje}`);
  check('Whole-heart EP: sequential activation with finite LAT', r.nActivated > 50 && r.latMax > r.latMin, `${r.nActivated} voxels, LAT up to ${r.latMax.toFixed(1)} ms`);
  check('Whole-heart EP: non-zero 12-lead pseudo-ECG deflections', r.ecgMax > 0 && safe(r.ecgMax), r.ecgMax.toExponential(2));
}
/* 4 cerebral 3D NS */
{
  const c = createCerebral3DNS({ nx: 48, ny: 48, nz: 16 });
  c.step(200);
  const base = c.split();
  const st = createCerebral3DNS({ nx: 48, ny: 48, nz: 16, stenosisL: 0.9 });
  st.step(200);
  const sten = st.split();
  const div = c.divergence();
  console.log(`  cerebral: div ${div.toExponential(2)}, ACom ${base.ACom.toFixed(3)} -> ${sten.ACom.toFixed(3)} mL/min`);
  check('Cerebral 3D NS: divergence bounded', safe(div) && div < 1e4, div.toExponential(2));
  check('Cerebral 3D NS: unilateral ICA stenosis changes ACom collateral flow', Math.abs(sten.ACom - base.ACom) > 1e-4, `${base.ACom.toFixed(3)} -> ${sten.ACom.toFixed(3)}`);
}
/* 5 neurovascular */
{
  const n = createNeurovascularNVU();
  const r = n.run();
  console.log(`  NVU: peak CBF ${r.peakCBF.toFixed(2)} at ${r.tPeakCBF.toFixed(1)} s, peak BOLD ${r.peakBOLD.toFixed(3)}`);
  check('Neurovascular: neural burst triggers delayed arteriolar dilation (CBF rise)', r.peakCBF > 1.05, r.peakCBF.toFixed(2));
  check('Neurovascular: positive peak BOLD response', r.peakBOLD > 0, r.peakBOLD.toFixed(3));
}
/* 6 digital twin EnKF */
{
  const t = createCardiacDigitalTwin();
  const r = t.run();
  console.log(`  EnKF RMSE: ${r.firstRMSE.toFixed(3)} -> ${r.finalRMSE.toFixed(3)}`);
  check('Digital twin: EnKF assimilation reduces parameter RMSE', r.finalRMSE < r.firstRMSE, `${r.firstRMSE.toFixed(3)} -> ${r.finalRMSE.toFixed(3)}`);
}
/* 7 myocardial deformation */
{
  const m = createMyocardialDeformation();
  for (let i = 0; i < 120; i++) m.step();
  const r = m.readouts();
  console.log(`  myocardial: thickening ${r.wallThickening.toFixed(3)}, twist diff ${r.twistDifference.toExponential(2)} rad, Jmin ${r.Jmin.toFixed(3)}`);
  check('Myocardial: active systole produces positive wall thickening', r.wallThickening > 0, r.wallThickening.toFixed(3));
  check('Myocardial: apical–basal twist difference non-zero', Math.abs(r.twistDifference) > 1e-4, r.twistDifference.toExponential(2));
  check('Myocardial: J = det(F) > 0.5 everywhere', r.Jmin > 0.5, r.Jmin.toFixed(3));
}
/* 8 pulmonary FSI */
{
  const p = createPulmonaryFSI({ nx: 40, ny: 32, nz: 16 });
  const b = p.bowing();
  console.log(`  pulmonary: posterior bowing ${b.posterior.toFixed(3)} mm vs anterior ${b.anterior.toFixed(3)} mm`);
  check('Pulmonary FSI: posterior trachealis bows inward more than the stiff anterior wall', Math.abs(b.posterior) > Math.abs(b.anterior), `${b.posterior.toFixed(3)} vs ${b.anterior.toFixed(3)}`);
}
/* 9 whole-brain network */
{
  const w = createWholeBrainNetwork({ T: 0.5, dt: 0.002 });
  w.run();
  const FC = w.fc();
  let bounded = true, maxr = 0;
  for (const r of w.rate) { if (!safe(r)) bounded = false; maxr = Math.max(maxr, r); }
  let sym = true, unit = true;
  for (let i = 0; i < 68; i++) { if (Math.abs(FC[i][i] - 1) > 1e-6) unit = false; for (let j = 0; j < 68; j++) if (Math.abs(FC[i][j] - FC[j][i]) > 1e-6) sym = false; }
  console.log(`  whole-brain: max rate ${maxr.toFixed(1)} Hz, FC symmetric ${sym}, unit diagonal ${unit}`);
  check('Whole-brain: bounded firing rates across all 68 regions', bounded && maxr <= 40, maxr.toFixed(1) + ' Hz');
  check('Whole-brain: valid symmetric FC matrix with unit diagonal', sym && unit, 'ok');
}
/* 10 brain electrodynamics */
{
  const b = createBrainElectrodynamics();
  const a = b.compare(1 / 16), c = b.compare(1 / 64);
  const eegDrop = a.eegScalp / c.eegScalp, megDrop = a.meg / c.meg;
  console.log(`  EEG scalp ${a.eegScalp.toExponential(2)} -> ${c.eegScalp.toExponential(2)} uV, MEG ${a.meg.toFixed(2)} -> ${c.meg.toFixed(2)} fT`);
  check('Brain electrodynamics: skull conductivity drop attenuates EEG more than MEG', eegDrop > megDrop * 1.5, `EEG x${eegDrop.toFixed(2)} vs MEG x${megDrop.toFixed(2)}`);
}
/* 11 CSF brain mechanics */
{
  const c = createCSFBrainMechanics();
  const r = c.run(3);
  const hi = createCSFBrainMechanics({ R_out: 2e9 });
  const r2 = hi.run(3);
  console.log(`  CSF: bidirectional ${r.bidirectional} (qMax ${r.qMax.toExponential(2)}, qMin ${r.qMin.toExponential(2)}), mean ICP ${r.meanICP.toFixed(0)} -> ${r2.meanICP.toFixed(0)} Pa`);
  check('CSF: alternating bidirectional aqueductal flow', r.bidirectional, `${r.qMax.toExponential(2)} / ${r.qMin.toExponential(2)}`);
  check('CSF: higher outflow resistance raises mean ventricular pressure', r2.meanICP > r.meanICP, `${r.meanICP.toFixed(0)} -> ${r2.meanICP.toFixed(0)} Pa`);
}
/* 12 vascular wall */
{
  const w = createVascularWall();
  const a = w.peakToMean(0), b = w.peakToMean(100 * Math.PI / 180);
  console.log(`  wall: peak/mean stress ratio ${a.ratio.toFixed(3)} (theta0=0) -> ${b.ratio.toFixed(3)} (theta0=100 deg)`);
  check('Vascular wall: opening angle (>60 deg) reduces peak-to-mean circumferential stress ratio', b.ratio < a.ratio, `${a.ratio.toFixed(3)} -> ${b.ratio.toFixed(3)}`);
}
/* 13 coronary 3D */
{
  const o = { nx: 48, ny: 32, nz: 16 };
  const s = createCoronary3D({ ...o }); s.setPhase(0.15); s.step(300);
  const d = createCoronary3D({ ...o }); d.setPhase(0.60); d.step(300);
  const qs = s.signedFlux(), qd = d.signedFlux();
  const b = createCoronary3D({ ...o }); b.setPhase(0.6); b.step(300);
  const h = createCoronary3D({ ...o, vaso: 4 }); h.setPhase(0.6); h.step(300);
  const cfr = h.signedFlux() / b.signedFlux();
  console.log(`  coronary: systole ${qs.toFixed(2)} mL/min, diastole ${qd.toFixed(2)} mL/min, CFR ${cfr.toFixed(2)}`);
  check('Coronary 3D: diastolic flow exceeds systolic flow at 60 bpm', qd > qs, `${qd.toFixed(2)} > ${qs.toFixed(2)} mL/min`);
  check('Coronary 3D: hyperaemic vasodilation yields CFR > 1.5', cfr > 1.5, cfr.toFixed(2));
}

const failed = R.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} check(s) FAILED of ${R.length}` : `\nAll ${R.length} checks passed`);
process.exit(failed ? 1 : 0);
