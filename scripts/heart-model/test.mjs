import { HeartSim } from '../../public/js/heart/model/index.js';

let pass = 0, fail = 0;
const results = [];

function check(name, actual, lo, hi, unit) {
  const ok = actual >= lo && actual <= hi;
  if (ok) pass++; else fail++;
  results.push({
    name,
    value: typeof actual === 'number' ? +actual.toFixed(2) : actual,
    range: lo + ' .. ' + hi + (unit ? ' ' + unit : ''),
    ok
  });
}

function assert(name, condition, detail) {
  if (condition) pass++; else fail++;
  results.push({ name, value: detail, range: 'exact', ok: condition });
}

console.log('settling + sampling one cycle ...');
const cyc = HeartSim.cycle(500);

const Vlv = cyc.map(s => s.V_lv);
const Pao = cyc.map(s => s.P_ao);
const edv = Math.max(...Vlv), esv = Math.min(...Vlv);
const sv = edv - esv;

check('EDV', edv, 100, 140, 'mL');
check('ESV', esv, 35, 65, 'mL');
check('Stroke volume', sv, 60, 80, 'mL');
check('Ejection fraction', sv / edv * 100, 50, 70, '%');
check('Cardiac output', sv * 72 / 1000, 4.0, 6.0, 'L/min');
check('Aortic systolic', Math.max(...Pao), 110, 130, 'mmHg');
check('Aortic diastolic', Math.min(...Pao), 70, 90, 'mmHg');
check('PA systolic', Math.max(...cyc.map(s => s.P_pa)), 18, 30, 'mmHg');
check('LA mean', cyc.reduce((a, s) => a + s.P_la, 0) / cyc.length, 4, 12, 'mmHg');
check('RA mean', cyc.reduce((a, s) => a + s.P_ra, 0) / cyc.length, 1, 7, 'mmHg');

/* volume conservation -- the free correctness test */
const vols = cyc.map(s => s.bloodVolume_mL);
const volSpread = Math.max(...vols) - Math.min(...vols);
assert('Blood volume conserved', volSpread < 1e-6, 'spread ' + volSpread.toExponential(2) + ' mL');

/* valve sequence: mitral must close before aortic opens */
function crossing(key, up) {
  for (let i = 1; i < cyc.length; i++) {
    const a = cyc[i - 1][key], b = cyc[i][key];
    if (up && a <= 0 && b > 0) return cyc[i].tc;
    if (!up && a > 0 && b <= 0) return cyc[i].tc;
  }
  return null;
}
const T = cyc[0].T;
const dist = (a, b) => { let d = b - a; if (d < 0) d += T; return d; };

const miClose = crossing('Q_mi', false);
const aoOpen = crossing('Q_ao', true);
const aoClose = crossing('Q_ao', false);
const miOpen = crossing('Q_mi', true);

assert('Mitral closes before aortic opens',
  miClose !== null && aoOpen !== null && dist(miClose, aoOpen) < 0.05,
  'gap ' + (miClose !== null && aoOpen !== null ? dist(miClose, aoOpen).toFixed(3) : '?') + ' s');
assert('Aortic closes before mitral opens',
  aoClose !== null && miOpen !== null && dist(aoClose, miOpen) < 0.30,
  'gap ' + (aoClose !== null && miOpen !== null ? dist(aoClose, miOpen).toFixed(3) : '?') + ' s');

/* ECG: Einthoven's law must hold exactly */
let maxErr = 0;
for (const s of cyc) {
  const e = s.ecg;
  maxErr = Math.max(maxErr, Math.abs(e.II - (e.I + e.III)));
}
assert('Einthoven II = I + III', maxErr < 1e-9, 'max error ' + maxErr.toExponential(2) + ' mV');

/* Goldberger relations */
let gErr = 0;
for (const s of cyc) {
  const e = s.ecg;
  gErr = Math.max(gErr,
    Math.abs(e.aVR + (e.I + e.II) / 2),
    Math.abs(e.aVL - (e.I - e.II / 2)),
    Math.abs(e.aVF - (e.II - e.I / 2)));
}
assert('Goldberger aVR/aVL/aVF', gErr < 1e-9, 'max error ' + gErr.toExponential(2) + ' mV');

/* aVR must be negative across the QRS -- a normal axis ECG */
const qrs = cyc.filter(s => s.tc > 0.005 && s.tc < 0.040);
const avrMin = Math.min(...qrs.map(s => s.ecg.aVR));
check('aVR minimum during QRS', avrMin, -2.0, -0.05, 'mV');

/* lead II must be the tallest positive lead for a normal axis */
const leadIIpeak = Math.max(...cyc.map(s => s.ecgLeadII));
check('Lead II R peak', leadIIpeak, 0.8, 1.6, 'mV');

/* cellular */
check('Calcium peak', Math.max(...cyc.map(s => s.Ca)), 0.6, 1.4, 'uM');
check('Sarcomere length min', Math.min(...cyc.map(s => s.sarcomere_um)), 1.55, 1.90, 'um');
check('Sarcomere length max', Math.max(...cyc.map(s => s.sarcomere_um)), 2.00, 2.30, 'um');
check('Peak tension', Math.max(...cyc.map(s => s.tension_kPa)), 20, 130, 'kPa');

/* electrophysiology */
check('SA node min', Math.min(...cyc.map(s => s.saNode_mV)), -62, -55, 'mV');
check('SA node max', Math.max(...cyc.map(s => s.saNode_mV)), 0, 15, 'mV');
const tl = cyc[0].conduction;
check('PR interval', tl.prInterval * cyc[0].T * 1000, 150, 175, 'ms');

/* coronary: left coronary flow must be higher in diastole than systole */
const systole = cyc.filter(s => s.tc > 0.05 && s.tc < 0.24);
const diastole = cyc.filter(s => s.tc > 0.45 && s.tc < 0.70);
const meanSys = systole.reduce((a, s) => a + s.coronaryLeft, 0) / systole.length;
const meanDia = diastole.reduce((a, s) => a + s.coronaryLeft, 0) / diastole.length;
assert('Left coronary flow higher in diastole', meanDia > meanSys,
  'dia=' + meanDia.toFixed(1) + ' sys=' + meanSys.toFixed(1));

/* heart sounds must be detected from the computed valve events */
const allSounds = cyc.flatMap(s => s.sounds);
const s1 = allSounds.filter(e => e.id === 'S1');
const s2 = allSounds.filter(e => e.id === 'S2');
assert('S1 detected from valve closure', s1.length >= 1, s1.length + ' event(s)');
assert('S2 detected from valve closure', s2.length >= 1, s2.length + ' event(s)');

/* wavefront must be monotonic through the conduction pathway */
const mid = cyc.find(s => s.phase > 0.90);
assert('Conduction wavefront reaches atria', mid && mid.wavefront.atria >= 1,
  mid ? mid.wavefront.atria.toFixed(2) : 'n/a');


/* ---------- closed-loop autonomic control ---------- */
const rest = HeartSim.setScenario('rest', 30);
check('Rest heart rate', rest.heartRate, 66, 80, 'bpm');

const exercise = HeartSim.setScenario('exercise', 30);
check('Exercise heart rate', exercise.heartRate, 100, 175, 'bpm');
assert('Exercise raises heart rate above rest',
  exercise.heartRate > rest.heartRate + 15,
  rest.heartRate.toFixed(1) + ' -> ' + exercise.heartRate.toFixed(1) + ' bpm');
check('Exercise aortic pressure', exercise.P_ao, 80, 165, 'mmHg');

const haem = HeartSim.setScenario('haemorrhage', 30);
assert('Haemorrhage raises heart rate above rest',
  haem.heartRate > rest.heartRate + 3,
  rest.heartRate.toFixed(1) + ' -> ' + haem.heartRate.toFixed(1) + ' bpm');
assert('Haemorrhage lowers blood volume',
  haem.bloodVolume_mL < rest.bloodVolume_mL * 0.95,
  rest.bloodVolume_mL.toFixed(0) + ' -> ' + haem.bloodVolume_mL.toFixed(0) + ' mL');

/* respiratory sinus arrhythmia: heart rate must oscillate with breathing,
   with nothing scripting it */
HeartSim.setScenario('rest', 30);
const hrSamples = [];
for (let i = 0; i < 48; i++) hrSamples.push(HeartSim.advance(0.1).heartRate);
const hrSpread = Math.max(...hrSamples) - Math.min(...hrSamples);
assert('Respiratory sinus arrhythmia emerges', hrSpread > 0.5,
  'swing ' + hrSpread.toFixed(2) + ' bpm over 4.8 s');

/* the loop must be stationary at rest: no drift over a long run */
HeartSim.setScenario('rest', 30);
const hrBefore = HeartSim.advance(0.1).heartRate;
const hrAfter = HeartSim.advance(60).heartRate;
assert('Resting heart rate is stationary', Math.abs(hrAfter - hrBefore) < 4,
  hrBefore.toFixed(1) + ' -> ' + hrAfter.toFixed(1) + ' bpm after 60 s');

/* ---------- arrhythmias ---------- */
function rrStats(log) {
  const rrs = log.map(b => b.rr);
  const mean = rrs.reduce((a, b) => a + b, 0) / rrs.length;
  const sd = Math.sqrt(rrs.reduce((a, b) => a + (b - mean) ** 2, 0) / rrs.length);
  return { mean, sd, n: rrs.length };
}

/* normal sinus rhythm as the control */
const sinus = HeartSim.setRhythm('sinus', 20);
check('Sinus heart rate', sinus.heartRate, 60, 85, 'bpm');
const sinusRR = rrStats(HeartSim.beatLog());
/* Some variation is normal -- that is respiratory sinus arrhythmia, not an
   arrhythmia. The meaningful test is that it is far more regular than AFib. */
check('Sinus RR variability', sinusRR.sd, 0, 0.08, 's');

/* atrial fibrillation: irregularly irregular, and no organised P wave */
const afib = HeartSim.setRhythm('afib', 20);
const afibRR = rrStats(HeartSim.beatLog());
assert('AFib is irregularly irregular', afibRR.sd > 0.08,
  'RR sd ' + afibRR.sd.toFixed(3) + ' s over ' + afibRR.n + ' beats');
assert('AFib is far more irregular than sinus', afibRR.sd > sinusRR.sd * 1.8,
  'sinus ' + sinusRR.sd.toFixed(3) + ' vs AFib ' + afibRR.sd.toFixed(3) + ' s');

HeartSim.setRhythm('sinus', 20);
const sinusCycle = HeartSim.cycle(400);
const sinusP = Math.max(...sinusCycle
  .filter(s => s.phase > 0.78 && s.phase < 0.86)
  .map(s => Math.abs(s.ecg.II)));

HeartSim.setRhythm('afib', 20);
const afibCycle = HeartSim.cycle(400);
const afibP = Math.max(...afibCycle
  .filter(s => s.phase > 0.78 && s.phase < 0.86)
  .map(s => Math.abs(s.ecg.II)));

assert('AFib removes the P wave', afibP < sinusP * 0.6,
  'P amplitude ' + sinusP.toFixed(3) + ' -> ' + afibP.toFixed(3) + ' mV');

/* first-degree AV block: conduction slowed, but every beat conducted */
HeartSim.setRhythm('avBlockFirstDegree', 20);
const block1 = HeartSim.cycle(400);
const pr1 = block1[0].conduction.prInterval * block1[0].T * 1000;
assert('First-degree block lengthens PR', pr1 > 240,
  'PR ' + pr1.toFixed(0) + ' ms');

/* Wenckebach: a QRS must actually be dropped */
HeartSim.setRhythm('avBlockWenckebach', 20);
const wenck = HeartSim.beatLog();
const dropped = wenck.filter(b => !b.ventricularActive).length;
assert('Wenckebach drops beats', dropped >= 2,
  dropped + ' dropped of ' + wenck.length + ' beats');

/* complete heart block: slow ventricular escape rate */
const complete = HeartSim.setRhythm('avBlockComplete', 25);
check('Complete block ventricular rate', complete.heartRate, 35, 46, 'bpm');

/* PVCs: early beat followed by a compensatory pause */
HeartSim.setRhythm('pvc', 20);
const pvcLog = HeartSim.beatLog();
const pvcBeats = pvcLog.filter(b => b.label.indexOf('Premature') === 0).length;
assert('PVCs occur', pvcBeats >= 2, pvcBeats + ' ectopic beats');
let sawShortThenLong = false;
for (let i = 1; i < pvcLog.length; i++) {
  if (pvcLog[i - 1].rr < 0.5 && pvcLog[i].rr > 0.9) { sawShortThenLong = true; break; }
}
assert('PVC followed by compensatory pause', sawShortThenLong,
  'short RR then long RR');

/* volume must still be conserved under every rhythm */
HeartSim.setRhythm('afib', 15);
const afibVols = [];
for (let i = 0; i < 20; i++) afibVols.push(HeartSim.advance(0.1).bloodVolume_mL);
const afibSpread = Math.max(...afibVols) - Math.min(...afibVols);
assert('Volume conserved in AFib', afibSpread < 1e-6,
  'spread ' + afibSpread.toExponential(2) + ' mL');

HeartSim.setRhythm('sinus', 20);

/* ---------- renderer wiring ---------- */
import { chamberScale, chamberScales } from '../../public/js/heart/model/render/chamber-deformation.js';
import { valveOpenFraction, valveAngle, valveStates } from '../../public/js/heart/model/render/valve-motion.js';
import { pressureColour, bloodColour, activationColour, toCss } from '../../public/js/heart/model/render/colour-mapping.js';
import { createHeartView, resolveByName } from '../../public/js/heart/model/render/heart-view.js';
import { createEcgTrace } from '../../public/js/heart/model/render/ecg-trace.js';

check('Chamber scale at EDV', chamberScale(120, 120), 0.999, 1.001, 'x');
check('Chamber scale at ESV', chamberScale(48.8, 120), 0.72, 0.76, 'x');
assert('Chamber scale is monotonic in volume',
  chamberScale(60, 120) < chamberScale(90, 120) && chamberScale(90, 120) < chamberScale(120, 120),
  '60 < 90 < 120');

check('Valve fraction at zero flow', valveOpenFraction(0, 450), 0, 0.001, '');
check('Valve fraction at peak flow', valveOpenFraction(450, 450), 1, 1, '');
check('Valve fraction is clamped', valveOpenFraction(9999, 450), 1, 1, '');
assert('Aortic valve closed angle below open angle',
  valveAngle(0, 'aortic') < valveAngle(400, 'aortic'),
  valveAngle(0, 'aortic').toFixed(2) + ' -> ' + valveAngle(400, 'aortic').toFixed(2) + ' rad');

const pc = pressureColour(200);
assert('Pressure colour goes red at high pressure', pc.r > pc.b, 'r=' + pc.r.toFixed(2) + ' b=' + pc.b.toFixed(2));
const pcLow = pressureColour(0);
assert('Pressure colour goes blue at low pressure', pcLow.b > pcLow.r, 'r=' + pcLow.r.toFixed(2) + ' b=' + pcLow.b.toFixed(2));

const arterial = bloodColour(1);
const venous = bloodColour(0);
assert('Arterial blood is brighter than venous', arterial.r > venous.r, 'r ' + venous.r.toFixed(2) + ' -> ' + arterial.r.toFixed(2));
assert('Colour converts to CSS', toCss({ r: 1, g: 0, b: 0 }) === 'rgb(255,0,0)', toCss({ r: 1, g: 0, b: 0 }));

const trace = createEcgTrace({ capacity: 5 });
[1, 2, 3, 4, 5, 6, 7].forEach(v => trace.push(v));
assert('ECG trace keeps the newest samples', trace.samples().join(',') === '3,4,5,6,7',
  trace.samples().join(','));
assert('ECG trace reports its length', trace.length() === 5, trace.length());

function fakeNode() {
  return {
    scale: { x: 1, y: 1, z: 1, set(a, b, c) { this.x = a; this.y = b; this.z = c; } },
    rotation: { x: 0, y: 0, z: 0 },
    material: {
      color: { r: 0, g: 0, b: 0, setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; } },
      emissive: { r: 0, g: 0, b: 0, setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; } }
    }
  };
}

const nodes = {};
['leftVentricle','rightVentricle','leftAtrium','rightAtrium',
 'mitralValve','tricuspidValve','aorticValve','pulmonaryValve',
 'aorta','purkinjeNetwork'].forEach(n => { nodes[n] = fakeNode(); });

const view = createHeartView({ resolve: name => nodes[name] });

let threw = false;
try { createHeartView({}); } catch (e) { threw = true; }
assert('Heart view requires a resolver', threw, 'throws without resolve');

HeartSim.setRhythm('sinus', 20);
const snap = HeartSim.state();
const applied = view.update(snap);

assert('View scales the left ventricle', applied.scales.lv > 0.5 && applied.scales.lv < 1.1,
  applied.scales.lv.toFixed(3));
assert('View applied a valve angle', nodes.aorticValve.rotation.z >= 0,
  nodes.aorticValve.rotation.z.toFixed(3));
assert('View applied a chamber colour', nodes.leftVentricle.material.color.r > 0,
  nodes.leftVentricle.material.color.r.toFixed(3));

/* the view must not mutate the snapshot */
const before = snap.V_lv;
view.update(snap);
assert('View does not mutate the snapshot', snap.V_lv === before, before.toFixed(2) + ' mL');

assert('resolveByName tolerates a missing scene', resolveByName(null)('anything') === null, 'null');

/* ---------- pathology ---------- */
const normalSnap = HeartSim.setPathology('none', 30);
const normalCycle = HeartSim.cycle(400);
const normalEDV = Math.max(...normalCycle.map(s => s.V_lv));
const normalESV = Math.min(...normalCycle.map(s => s.V_lv));
const normalEF = (normalEDV - normalESV) / normalEDV * 100;
const normalSV = normalEDV - normalESV;
const normalGradient = Math.max(...normalCycle.map(s => s.P_lv)) -
                       Math.max(...normalCycle.map(s => s.P_ao));

check('Normal ejection fraction', normalEF, 50, 70, '%');
assert('Normal heart has no murmur', normalSnap.murmur === null, 'none');

/* aortic stenosis: the ventricle must generate a much larger gradient */
const asCycle = HeartSim.setPathology('aorticStenosis', 30);
const asData = HeartSim.cycle(400);
const asGradient = Math.max(...asData.map(s => s.P_lv)) -
                   Math.max(...asData.map(s => s.P_ao));
const asEDV = Math.max(...asData.map(s => s.V_lv));
const asESV = Math.min(...asData.map(s => s.V_lv));
const asSV = asEDV - asESV;

assert('Aortic stenosis raises the LV-aortic gradient', asGradient > normalGradient * 1.8,
  normalGradient.toFixed(1) + ' -> ' + asGradient.toFixed(1) + ' mmHg');
assert('Aortic stenosis reduces stroke volume', asSV < normalSV,
  normalSV.toFixed(1) + ' -> ' + asSV.toFixed(1) + ' mL');
const asMurmur = asData.find(s => s.murmur);
assert('Aortic stenosis produces a systolic murmur',
  asMurmur && asMurmur.murmur.phase === 'systolic',
  asMurmur ? asMurmur.murmur.character : 'none');

/* systolic heart failure: weak, dilated ventricle */
const hfData = HeartSim.cycle(400);
const hfEDV = Math.max(...hfData.map(s => s.V_lv));
const hfESV = Math.min(...hfData.map(s => s.V_lv));
const hfEF = (hfEDV - hfESV) / hfEDV * 100;

HeartSim.setPathology('systolicHeartFailure', 30);
const hfSnap = HeartSim.cycle(400);
const hfEDV2 = Math.max(...hfSnap.map(s => s.V_lv));
const hfESV2 = Math.min(...hfSnap.map(s => s.V_lv));
const hfEF2 = (hfEDV2 - hfESV2) / hfEDV2 * 100;

assert('Heart failure drops ejection fraction below 45%', hfEF2 < 45,
  hfEF2.toFixed(1) + ' %');
assert('Heart failure dilates the ventricle', hfEDV2 > normalEDV,
  normalEDV.toFixed(0) + ' -> ' + hfEDV2.toFixed(0) + ' mL');
assert('Heart failure reduces stroke volume', (hfEDV2 - hfESV2) < normalSV,
  normalSV.toFixed(1) + ' -> ' + (hfEDV2 - hfESV2).toFixed(1) + ' mL');

/* mitral regurgitation: backflow into the atrium during systole */
HeartSim.setPathology('mitralRegurgitation', 30);
const mrCycle = HeartSim.cycle(400);
const mrBackflow = Math.min(...mrCycle.map(s => s.Q_mi));

HeartSim.setPathology('none', 30);
const normalCycle2 = HeartSim.cycle(400);
const normalBackflow = Math.min(...normalCycle2.map(s => s.Q_mi));

assert('Mitral regurgitation causes systolic backflow', mrBackflow < normalBackflow - 20,
  normalBackflow.toFixed(1) + ' -> ' + mrBackflow.toFixed(1) + ' mL/s');
check('Mitral regurgitant jet is physiological', Math.abs(mrBackflow), 80, 700, 'mL/s');

/* aortic regurgitation: backflow into the ventricle during diastole */
HeartSim.setPathology('aorticRegurgitation', 30);
const arCycle = HeartSim.cycle(400);
const arBackflow = Math.min(...arCycle.map(s => s.Q_ao));

HeartSim.setPathology('none', 30);
const normalAo = Math.min(...HeartSim.cycle(400).map(s => s.Q_ao));

assert('Aortic regurgitation causes diastolic backflow', arBackflow < normalAo - 20,
  normalAo.toFixed(1) + ' -> ' + arBackflow.toFixed(1) + ' mL/s');
check('Aortic regurgitant jet is physiological', Math.abs(arBackflow), 80, 700, 'mL/s');

/* concentric hypertrophy: stiff diastole, preserved ejection fraction */
HeartSim.setPathology('concentricHypertrophy', 30);
const chCycle = HeartSim.cycle(400);
const chEDV = Math.max(...chCycle.map(s => s.V_lv));
const chESV = Math.min(...chCycle.map(s => s.V_lv));
const chEF = (chEDV - chESV) / chEDV * 100;

assert('Hypertrophy preserves ejection fraction', chEF > 45,
  chEF.toFixed(1) + ' %');
assert('Hypertrophy stiffens diastole', Math.min(...chCycle.map(s => s.P_lv)) > 2,
  'LV diastolic ' + Math.min(...chCycle.map(s => s.P_lv)).toFixed(1) + ' mmHg');

/* volume must stay conserved with a leaky valve */
const mrVols = [];
for (let i = 0; i < 20; i++) mrVols.push(HeartSim.advance(0.1).bloodVolume_mL);
const mrSpread = Math.max(...mrVols) - Math.min(...mrVols);
assert('Volume conserved with regurgitation', mrSpread < 1e-6,
  'spread ' + mrSpread.toExponential(2) + ' mL');

assert('Pathology list is complete', HeartSim.pathologies().length === 7,
  HeartSim.pathologies().join(', '));

HeartSim.setPathology('none', 30);

/* ---------- atlas scene binding ---------- */
import { buildAtlasNodes, bindingReport, CHAMBER_KEY, VALVE_KEY } from '../../public/js/heart/model/render/atlas-binding.js';

function fakeMesh(partName, base) {
  return {
    scale: {
      x: base[0], y: base[1], z: base[2],
      set(a, b, c) { this.x = a; this.y = b; this.z = c; }
    },
    material: {
      color: { r: 0, g: 0, b: 0, setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; } },
      emissive: { r: 0, g: 0, b: 0, setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; } }
    },
    userData: { p: { n: partName } },
    parent: null
  };
}

/* the atlas stores the LV twice: a cavity mesh and a separate wall shell */
const lvCavity = fakeMesh('Left ventricle', [0.8, 1.4, 0.8]);
const lvWall = fakeMesh('Left ventricle', [0.9, 1.45, 0.9]);
const cm = [
  { m: fakeMesh('Right atrium', [0.9, 1.1, 0.9]), k: 'a', s: { x: 0.9, y: 1.1, z: 0.9 } },
  { m: fakeMesh('Right ventricle', [0.85, 1.3, 0.7]), k: 'v', s: { x: 0.85, y: 1.3, z: 0.7 } },
  { m: fakeMesh('Left atrium', [1, 0.9, 1]), k: 'a', s: { x: 1, y: 0.9, z: 1 } },
  { m: lvCavity, k: 'v', s: { x: 0.8, y: 1.4, z: 0.8 } },
  { m: lvWall, k: 'v', s: { x: 0.9, y: 1.45, z: 0.9 } }
];

const valveGroup = {
  scale: { x: 1, y: 1, z: 1, set(a, b, c) { this.x = a; this.y = b; this.z = c; } },
  children: [{ material: { color: { r: 0, g: 0, b: 0, setRGB() {} } } }]
};
const mitralMesh = { parent: valveGroup };
const vl = [{ P: { n: 'Mitral (bicuspid) valve', m: [mitralMesh] }, t: 'av' }];

const atlasNodes = buildAtlasNodes({ cm, vl });

assert('Binding groups both LV meshes under one name',
  atlasNodes.leftVentricle && atlasNodes.leftVentricle.length === 2,
  atlasNodes.leftVentricle ? atlasNodes.leftVentricle.length + ' meshes' : 'none');
assert('Binding finds all four chambers',
  ['leftVentricle','rightVentricle','leftAtrium','rightAtrium'].every(k => atlasNodes[k]),
  Object.keys(atlasNodes).join(', '));
assert('Binding finds the mitral valve group',
  atlasNodes.mitralValve && atlasNodes.mitralValve.length === 1, 'group');

/* the critical one: a uniform model scale must PRESERVE the non-uniform base
   shape, not flatten it */
const lvNode = atlasNodes.leftVentricle[0];
lvNode.scale.set(0.74, 0.74, 0.74);
check('LV base X preserved', lvCavity.scale.x, 0.591, 0.593, '');
check('LV base Y preserved', lvCavity.scale.y, 1.035, 1.037, '');
assert('LV stays non-uniform after scaling',
  Math.abs(lvCavity.scale.x - lvCavity.scale.y) > 0.4,
  'x=' + lvCavity.scale.x.toFixed(2) + ' y=' + lvCavity.scale.y.toFixed(2));

const report = bindingReport(atlasNodes);
assert('Binding reports what is missing', report.missing.length > 0 && !report.complete,
  'missing: ' + report.missing.join(', '));

/* end to end: view applies to every mesh of a multi-mesh chamber */
HeartSim.setPathology('none', 30);
const atlasSnap = HeartSim.state();
const atlasView = createHeartView({ resolve: n => atlasNodes[n] || null });
atlasView.update(atlasSnap);
assert('View updates every mesh of a chamber',
  lvCavity.scale.y !== 1.4 || lvWall.scale.y !== 1.45,
  'cavity y=' + lvCavity.scale.y.toFixed(2) + ' wall y=' + lvWall.scale.y.toFixed(2));
assert('View tolerates a missing node', atlasView.update(atlasSnap) !== null, 'no throw');

/* ---------- tissue electrophysiology (reaction-diffusion) ---------- */
import { createTissue, planarProtocol, spiralProtocol, measureConductionVelocity } from '../../public/js/heart/model/electrophysiology/tissue/monodomain.js';
import { pseudoEcg, limbElectrodes, limbLeads } from '../../public/js/heart/model/electrophysiology/tissue/pseudo-ecg.js';
import { ALIEV_PANFILOV, reactionU } from '../../public/js/heart/model/electrophysiology/tissue/ionic-model.js';

/* the solver must refuse an unstable step rather than produce garbage */
let cflThrew = false;
try { createTissue({ nx: 32, ny: 32, dt: 5.0 }); } catch (e) { cflThrew = true; }
assert('Solver enforces the CFL limit', cflThrew, 'throws on dt too large');

/* the ionic model must be bistable: resting state stable, excited state drives up */
assert('Resting cell is stable', Math.abs(reactionU(0, 0, ALIEV_PANFILOV)) < 1e-9, 'du/dt = 0');
assert('Excited cell is pushed toward 1', reactionU(0.5, 0, ALIEV_PANFILOV) > 0,
  reactionU(0.5, 0, ALIEV_PANFILOV).toFixed(3));

/* planar wave: must propagate at a physiological speed */
const planarTissue = createTissue({ nx: 64, ny: 64 });
planarProtocol(planarTissue, 2);
const cv = measureConductionVelocity(planarTissue, 32, 5, 58);
check('Conduction velocity', cv, 35, 85, 'cm/s');

/* and it must then die out, not sustain itself */
planarTissue.run(400);
check('Planar wave extinguishes', planarTissue.activity(), 0, 0.02, '');

/* spiral wave: a free wavefront end must curl and keep going */
const spiralTissue = createTissue({ nx: 64, ny: 64 });
spiralProtocol(spiralTissue, 60, 1);
spiralTissue.run(800);
assert('Spiral wave sustains (fibrillation)', spiralTissue.activity() > 0.05,
  'mean u ' + spiralTissue.activity().toFixed(3) + ' after 800 ms');
assert('Spiral keeps tissue excited', spiralTissue.excitedCount() > 50,
  spiralTissue.excitedCount() + ' cells excited');

/* pseudo-ECG must respond to the wavefront, and differ between rhythms */
const eTissue = createTissue({ nx: 48, ny: 48 });
planarProtocol(eTissue, 2);
eTissue.run(10);
const eElec = limbElectrodes(eTissue);
const phiPlanar = pseudoEcg(eTissue, [eElec.RA, eElec.LA, eElec.LL]);
const planarLeads = limbLeads({ RA: phiPlanar[0], LA: phiPlanar[1], LL: phiPlanar[2] });

assert('Pseudo-ECG is non-zero during a wave', Math.abs(planarLeads.II) > 0,
  planarLeads.II.toFixed(3));
assert('Lead III = II - I exactly',
  Math.abs(planarLeads.III - (planarLeads.II - planarLeads.I)) < 1e-9,
  planarLeads.III.toFixed(6));

const eSpiral = createTissue({ nx: 48, ny: 48 });
spiralProtocol(eSpiral, 60, 1);
eSpiral.run(300);
const phiSpiral = pseudoEcg(eSpiral, [eElec.RA, eElec.LA, eElec.LL]);
const spiralLeads = limbLeads({ RA: phiSpiral[0], LA: phiSpiral[1], LL: phiSpiral[2] });

assert('Fibrillation produces a different ECG from sinus',
  Math.abs(spiralLeads.II - planarLeads.II) > 1e-6,
  'planar ' + planarLeads.II.toFixed(3) + ' vs spiral ' + spiralLeads.II.toFixed(3));

/* ---------- tissue ECG bridge ---------- */
import { createTissueEcg } from '../../public/js/heart/model/electrophysiology/tissue/ecg-bridge.js';

const bridge = createTissueEcg({ nx: 40, ny: 40 });
assert('Bridge produced a trace', bridge.sampleCount > 100, bridge.sampleCount + ' samples');
check('Bridge peak is normalised', bridge.peakMv(), 0.80, 1.00, 'mV');
assert('Bridge reports its conduction velocity', bridge.conductionVelocity > 30,
  bridge.conductionVelocity.toFixed(1) + ' cm/s');
assert('Bridge is marked as a tissue source', bridge.source === 'tissue', bridge.source);

/* outside the QT window there is no ventricular electrical activity */
const outside1 = bridge.at(0.005);
const outside2 = bridge.at(0.800);
assert('ECG is zero before the QT window', outside1.II === 0 && outside1.I === 0, 'zero');
assert('ECG is zero after the QT window', outside2.II === 0 && outside2.I === 0, 'zero');

/* the lead relations must hold exactly, as they do for the dipole */
let bridgeErr = 0;
for (let p = 0.02; p < 0.50; p += 0.01) {
  const e = bridge.at(p);
  bridgeErr = Math.max(bridgeErr,
    Math.abs(e.III - (e.II - e.I)),
    Math.abs(e.aVR + (e.I + e.II) / 2),
    Math.abs(e.aVL - (e.I - e.II / 2)),
    Math.abs(e.aVF - (e.II - e.I / 2)));
}
assert('Tissue ECG obeys the lead relations', bridgeErr < 1e-9,
  'max error ' + bridgeErr.toExponential(2) + ' mV');

/* orientation: lead II net positive, aVR net negative */
let areaII = 0, areaAVR = 0;
for (let i = 0; i < bridge.trace.leadII.length; i++) {
  const ii = bridge.trace.leadII[i];
  const i1 = bridge.trace.leadI[i];
  areaII += ii;
  areaAVR += -(i1 + ii) / 2;
}
assert('Lead II is net positive', areaII > 0, 'area ' + areaII.toFixed(3));
assert('aVR is net negative', areaAVR < 0, 'area ' + areaAVR.toFixed(3));

/* and it must genuinely differ from the fitted dipole */
HeartSim.setPathology('none', 25);
HeartSim.setRhythm('sinus', 15);
const dipoleSnap = HeartSim.state();
HeartSim.enableTissueEcg({ nx: 40, ny: 40 });
const tissueSnap = HeartSim.state();
assert('Snapshot reports the tissue source', tissueSnap.ecgSource === 'tissue', tissueSnap.ecgSource);
assert('Snapshot reported the dipole before', dipoleSnap.ecgSource === 'dipole', dipoleSnap.ecgSource);

/* sweep a full cycle: the trace is deliberately zero outside the QT window,
   so a short advance can miss it entirely */
let differs = false;
for (let k = 0; k < 220; k++) {
  const s = HeartSim.advance(0.005);
  if (s.phase > 0.02 && s.phase < 0.50 && Math.abs(s.ecg.II) > 1e-9) { differs = true; break; }
}
assert('Tissue ECG actually drives the snapshot', differs, 'non-zero in the QT window');

HeartSim.disableTissueEcg();
assert('Disabling restores the dipole', HeartSim.state().ecgSource === 'dipole', 'dipole');

/* ---------- 3D ventricle tissue ---------- */
import { createTissue3D, planarProtocol3D, scrollSeed, measureVelocity3D } from '../../public/js/heart/model/electrophysiology/tissue/monodomain3d.js';
import { ventricleMask } from '../../public/js/heart/model/electrophysiology/tissue/ventricle-geometry.js';
import { pseudoEcg3D, limbElectrodes3D, limbLeads as limbLeads3D } from '../../public/js/heart/model/electrophysiology/tissue/pseudo-ecg3d.js';

/* the 3D stability limit is tighter: dt <= dx^2 / (6D), not /(4D) */
let cfl3dThrew = false;
try { createTissue3D({ nx: 16, ny: 16, nz: 16, dt: 2.0 }); } catch (e) { cfl3dThrew = true; }
assert('3D solver enforces its CFL limit', cfl3dThrew, 'throws on dt too large');

const cfl3 = createTissue3D({ nx: 16, ny: 16, nz: 16 }).cflLimit;
const cfl2 = createTissue({ nx: 16, ny: 16 }).cflLimit;
assert('3D CFL limit is tighter than 2D', cfl3 < cfl2,
  cfl3.toFixed(4) + ' vs ' + cfl2.toFixed(4) + ' ms');

/* geometry: a thick-walled shell, so the centre must be empty cavity */
const geo = ventricleMask({ nx: 24, ny: 24, nz: 24 });
assert('Ventricle mask has tissue', geo.tissueCells > 500, geo.tissueCells + ' cells');
assert('Ventricle wall is a shell, not solid',
  geo.tissueCells < 24 * 24 * 24 * 0.6,
  (100 * geo.tissueCells / (24 ** 3)).toFixed(0) + '% of the box');
const centreIdx = 12 * 24 * 24 + 12 * 24 + 12;
assert('Ventricle centre is cavity', geo.mask[centreIdx] === 0, 'empty');

/* planar wave through the wall */
const p3 = createTissue3D({ nx: 24, ny: 24, nz: 24 });
planarProtocol3D(p3);
const cv3 = measureVelocity3D(p3, 12, 12, 2, 21);
check('3D conduction velocity', cv3, 25, 85, 'cm/s');
p3.run(400);
check('3D planar wave extinguishes', p3.activity(), 0, 0.02, '');

/* scroll wave, seeded inside the wall */
const s3 = createTissue3D({ nx: 28, ny: 28, nz: 28 });
scrollSeed(s3, 0.6);
s3.run(800);
assert('Scroll wave sustains (3D fibrillation)', s3.activity() > 0.05,
  'mean u ' + s3.activity().toFixed(3));
assert('Scroll keeps tissue excited', s3.excitedCount() > 50,
  s3.excitedCount() + ' cells');

/* the finding: a seed centred on the cavity axis produces nothing */
const dead3 = createTissue3D({ nx: 24, ny: 24, nz: 24 });
scrollSeed(dead3, 0.6, 0.5, 0.5);
dead3.run(600);
assert('Cavity-centred scroll dies (documents the trap)', dead3.activity() < 0.02,
  'mean u ' + dead3.activity().toFixed(4));

/* 3D pseudo-ECG */
const e3 = createTissue3D({ nx: 24, ny: 24, nz: 24 });
planarProtocol3D(e3);
e3.run(12);
const el3 = limbElectrodes3D(e3);
const phi3 = pseudoEcg3D(e3, [el3.RA, el3.LA, el3.LL]);
const leads3 = limbLeads3D({ RA: phi3[0], LA: phi3[1], LL: phi3[2] });
assert('3D pseudo-ECG is non-zero', Math.abs(leads3.II) > 0, leads3.II.toFixed(2));
assert('3D lead III = II - I exactly',
  Math.abs(leads3.III - (leads3.II - leads3.I)) < 1e-9, leads3.III.toFixed(4));

/* ---------- 3D ECG bridge ---------- */
const bridge2d = createTissueEcg({ mode: '2d', nx: 40, ny: 40 });
const bridge3d = createTissueEcg({ mode: '3d', nx: 18, ny: 18, nz: 18 });

assert('2D bridge reports its mode', bridge2d.mode === '2d', bridge2d.mode);
assert('3D bridge reports its mode', bridge3d.mode === '3d', bridge3d.mode);
assert('3D bridge used the shell geometry', bridge3d.tissueCells < 18 ** 3 * 0.6,
  bridge3d.tissueCells + ' of ' + (18 ** 3) + ' cells');
check('3D bridge peak is normalised', bridge3d.peakMv(), 0.80, 1.00, 'mV');

/* the lead relations must still hold exactly with the 3D source */
let b3Err = 0;
for (let p = 0.02; p < 0.50; p += 0.01) {
  const e = bridge3d.at(p);
  b3Err = Math.max(b3Err,
    Math.abs(e.III - (e.II - e.I)),
    Math.abs(e.aVR + (e.I + e.II) / 2),
    Math.abs(e.aVL - (e.I - e.II / 2)),
    Math.abs(e.aVF - (e.II - e.I / 2)));
}
assert('3D ECG obeys the lead relations', b3Err < 1e-9,
  'max error ' + b3Err.toExponential(2) + ' mV');

/* THE POINT OF 3D: a curved activation front breaks the symmetric biphasic
   complex that a flat 2D wavefront produces */
const m2 = bridge2d.morphology();
const m3 = bridge3d.morphology();
assert('3D complex is more R-dominant than 2D', m3.rDominance > m2.rDominance,
  '2D ' + m2.rDominance.toFixed(2) + ' vs 3D ' + m3.rDominance.toFixed(2));

assert('3D ECG is net positive in lead II',
  bridge3d.trace.leadII.reduce((a, b) => a + b, 0) > 0,
  'area ' + bridge3d.trace.leadII.reduce((a, b) => a + b, 0).toFixed(2));

/* and it must actually reach the main loop */
HeartSim.setPathology('none', 25);
HeartSim.setRhythm('sinus', 15);
HeartSim.enableTissueEcg({ mode: '3d', nx: 18, ny: 18, nz: 18 });
const snap3d = HeartSim.state();
assert('3D ECG drives the snapshot', snap3d.ecgSource === 'tissue', snap3d.ecgSource);

let sawNonZero = false;
for (let k = 0; k < 220; k++) {
  const s = HeartSim.advance(0.005);
  if (s.phase > 0.02 && s.phase < 0.50 && Math.abs(s.ecg.II) > 1e-9) { sawNonZero = true; break; }
}
assert('3D trace produces non-zero beats', sawNonZero, 'non-zero in the QT window');

HeartSim.disableTissueEcg();
assert('Disabling restores the dipole again', HeartSim.state().ecgSource === 'dipole', 'dipole');

/* ---------- tissue rendering ---------- */
import { buildTissuePoints, colourFromFrame, colourFromTissue, applyToGeometry, createTissuePlayer } from '../../public/js/heart/model/render/tissue-view.js';

const rt = createTissue3D({ nx: 20, ny: 20, nz: 20 });
const pts = buildTissuePoints(rt, { scale: 1 });

assert('Points cover every tissue cell', pts.count === rt.tissueCells,
  pts.count + ' vs ' + rt.tissueCells);
assert('Position buffer is 3 floats per point', pts.positions.length === pts.count * 3,
  pts.positions.length + ' floats');

/* centred on the origin */
let sx = 0, sy = 0, sz = 0;
for (let i = 0; i < pts.count; i++) {
  sx += pts.positions[i * 3];
  sy += pts.positions[i * 3 + 1];
  sz += pts.positions[i * 3 + 2];
}
assert('Points are centred on the origin',
  Math.abs(sx / pts.count) < 0.05 && Math.abs(sz / pts.count) < 0.05,
  'mean x ' + (sx / pts.count).toFixed(3));

/* colouring: resting dark, excited amber */
const frameSize = rt.nx * rt.ny * rt.nz;
const restFrame = new Uint8Array(frameSize);
const activeFrame = new Uint8Array(frameSize);
for (let i = 0; i < pts.count; i++) {
  activeFrame[pts.cellIndices[i]] = 255;
}

const colours = new Float32Array(pts.count * 3);
colourFromFrame(restFrame, pts.cellIndices, colours);
const restR = colours[0], restG = colours[1];

colourFromFrame(activeFrame, pts.cellIndices, colours);
const actR = colours[0], actG = colours[1];

assert('Resting tissue is darker than excited', actR > restR && actG > restG,
  'rest ' + restR.toFixed(2) + ' -> active ' + actR.toFixed(2));
assert('Colours stay inside 0..1',
  colours.every(v => v >= 0 && v <= 1), 'in range');

/* colouring straight from a live tissue object gives the same result */
const live = new Float32Array(pts.count * 3);
colourFromTissue(rt, pts.cellIndices, live);
assert('Live colouring matches frame colouring', Math.abs(live[0] - restR) < 1e-6,
  live[0].toFixed(4));

/* geometry adapter */
let wrote = 0;
const fakeGeometry = { setAttribute(name) { wrote++; } };
assert('Geometry adapter writes attributes', applyToGeometry(fakeGeometry, pts.positions, colours) && wrote === 2,
  wrote + ' attributes');
assert('Geometry adapter tolerates a bad target', applyToGeometry(null, pts.positions) === false, 'false');

/* player wraps and returns whole frames */
const header = { nx: 4, ny: 4, nz: 4, frameMs: 10, frames: 3, cellCount: 1 };
const payload = new Uint8Array(4 * 4 * 4 * 3);
for (let f = 0; f < 3; f++) payload[f * 64] = f + 1;
const player = createTissuePlayer(header, payload);
assert('Player returns the right frame size', player.frameAt(0).length === 64, player.frameAt(0).length);
assert('Player picks the frame for a time', player.frameAt(15)[0] === 2, player.frameAt(15)[0]);
assert('Player wraps past the end', player.frameAt(35)[0] === 1, player.frameAt(35)[0]);
assert('Player reports its duration', player.durationMs === 30, player.durationMs);

/* wall thickness: a scroll wave needs enough of it */
const thin = createTissue3D({ nx: 24, ny: 24, nz: 24 });
scrollSeed(thin, 0.6);
thin.run(200);
assert('Scroll dies in a thin wall (documents the limit)', thin.activity() < 0.02,
  'mean u ' + thin.activity().toFixed(4));

const thick = createTissue3D({ nx: 28, ny: 28, nz: 28 });
scrollSeed(thick, 0.6);
thick.run(200);
assert('Scroll survives a thick wall', thick.activity() > 0.05,
  'mean u ' + thick.activity().toFixed(3));

/* ---------- torso boundary element model ---------- */
import { buildTorsoMesh, surfacePoint } from '../../public/js/heart/model/electrophysiology/torso/torso-mesh.js';
import { solidAngle, buildSystemMatrix, buildTransferMatrix, applyTransfer, invert } from '../../public/js/heart/model/electrophysiology/torso/boundary-element.js';
import { createTorsoEcg, PRECORDIAL_POSITIONS } from '../../public/js/heart/model/electrophysiology/torso/torso-ecg.js';

const tmesh = buildTorsoMesh({ lat: 12, lon: 24 });

/* a closed surface must subtend exactly 4 pi at an interior point */
let totalOmega = 0;
for (let t = 0; t < tmesh.triangleCount; t++) {
  const [i0, i1, i2] = tmesh.triangles[t];
  totalOmega += solidAngle([0, 0, 0], tmesh.vertices[i0], tmesh.vertices[i1], tmesh.vertices[i2]);
}
check('Torso subtends 4 pi at its centre', totalOmega, 12.5663, 12.5664, 'sr');

/* no degenerate facets: the caps used to emit triangles with two identical
   vertices, which produced NaN normals and silently corrupted the solve */
let degenerate = 0;
for (let t = 0; t < tmesh.triangleCount; t++) {
  const [i0, i1, i2] = tmesh.triangles[t];
  if (i0 === i1 || i1 === i2 || i0 === i2) degenerate++;
}
assert('No degenerate triangles', degenerate === 0, degenerate + ' found');

/* the defining test of the transfer matrix: a uniform source field must give
   a surface potential of exactly twice its magnitude */
const tTransfer = buildTransferMatrix(tmesh);
const onesField = new Float64Array(tmesh.nodeCount).fill(1);
const doubled = applyTransfer(tTransfer, onesField, tmesh.nodeCount);
let dMean = 0, dMin = Infinity, dMax = -Infinity;
for (let i = 0; i < doubled.length; i++) {
  dMean += doubled[i];
  if (doubled[i] < dMin) dMin = doubled[i];
  if (doubled[i] > dMax) dMax = doubled[i];
}
dMean /= doubled.length;
check('Constant field doubles at the surface', dMean, 1.9999, 2.0001, 'x');
assert('Doubling is uniform, not just on average', dMax - dMin < 1e-9,
  'spread ' + (dMax - dMin).toExponential(2));

/* matrix inversion must round-trip */
const nInv = 6;
const small = new Float64Array(nInv * nInv);
for (let i = 0; i < nInv; i++) for (let j = 0; j < nInv; j++) small[i * nInv + j] = (i === j ? 3 : 0.5);
const smallInv = invert(small, nInv);
let roundTrip = 0;
for (let i = 0; i < nInv; i++) {
  for (let j = 0; j < nInv; j++) {
    let s = 0;
    for (let k = 0; k < nInv; k++) s += small[i * nInv + k] * smallInv[k * nInv + j];
    roundTrip = Math.max(roundTrip, Math.abs(s - (i === j ? 1 : 0)));
  }
}
assert('Matrix inversion round-trips', roundTrip < 1e-12, roundTrip.toExponential(2));

/* twelve leads from one source */
const torso = createTorsoEcg({ lat: 16, lon: 32 });
const src = [{ x: 4, y: 3, z: 0, mx: 0.5, my: 0, mz: 1.0 }];
const L12 = torso.leads(src);

assert('All twelve leads are finite',
  ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6']
    .every(k => Number.isFinite(L12[k])), 'finite');

assert('Einthoven holds in the torso solution',
  Math.abs(L12.II - (L12.I + L12.III)) < 1e-12,
  Math.abs(L12.II - (L12.I + L12.III)).toExponential(2));

assert('aVR equals -(I+II)/2', Math.abs(L12.aVR + (L12.I + L12.II) / 2) < 1e-12,
  Math.abs(L12.aVR + (L12.I + L12.II) / 2).toExponential(2));

/* the six chest electrodes must be six different places */
const pNodes = torso.precordial.map(p => p.node);
assert('Precordial leads are distinct nodes', new Set(pNodes).size === 6,
  new Set(pNodes).size + ' distinct');

/* and they must show a progression rather than six copies */
const vVals = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'].map(k => L12[k]);
const vSpread = Math.max(...vVals) - Math.min(...vVals);
assert('Precordial leads show a progression', vSpread > Math.abs(L12.V1) * 0.5,
  'spread ' + vSpread.toFixed(4));

/* ---------- top-level facade ---------- */
import { Heart } from '../../public/js/heart/model/heart.js';

assert('Facade exposes the simulation', typeof Heart.sim.state === 'function', 'Heart.sim.state');
assert('Facade exposes twelveLead', typeof Heart.twelveLead === 'function', 'Heart.twelveLead');
assert('Facade exposes the tissue grids', typeof Heart.tissue2d === 'function' && typeof Heart.tissue3d === 'function', 'both');
assert('Facade exposes the renderers', typeof Heart.view === 'function' && typeof Heart.ecgTrace === 'function', 'both');
assert('Facade exposes the protocols', typeof Heart.spiral2d === 'function' && typeof Heart.scroll3d === 'function', 'both');

const desc = Heart.describe();
assert('describe() covers every area',
  desc.simulation.length > 0 && desc.electrical.length > 0 &&
  desc.rendering.length > 0 && desc.limits.length > 0,
  Object.keys(desc).join(', '));
assert('describe() names the honest limits', desc.limits.length >= 3,
  desc.limits.length + ' limits documented');

const st = Heart.selfTest();
assert('Facade self-test passes', st.ok, st.pass + ' passed, ' + st.fail + ' failed');

/* twelve leads driven by the lumped model */
Heart.sim.setPathology('none', 25);
Heart.sim.setRhythm('sinus', 15);

const leadKeys = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
const quiet = Heart.twelveLead(Heart.sim.state());
assert('Twelve leads are all present', leadKeys.every(k => k in quiet), leadKeys.length + ' leads');

/* sweep to systole and confirm the leads actually move */
let peakLeads = null, peakEv = 0;
for (let k = 0; k < 200; k++) {
  const s = Heart.sim.advance(0.005);
  if (s.e_v > peakEv) { peakEv = s.e_v; peakLeads = Heart.twelveLead(s); }
}
assert('Leads respond to activation', peakEv > 0.5 && Math.abs(peakLeads.II) > 0,
  'e_v ' + peakEv.toFixed(2) + ', II ' + peakLeads.II.toFixed(5));

/* The activation envelope is a sigmoid, so it never reaches exactly zero --
   it reaches a few parts in 10^8. The meaningful statement is that the leads
   are negligible against systole (about 3.5e-3), not that they are bit-exact
   zero. */
assert('Leads are silent when nothing is activated',
  Math.abs(quiet.II) < 1e-6, quiet.II.toExponential(2));

/* the precordial progression must survive the trip through the facade */
assert('V4 exceeds V1 during activation', Math.abs(peakLeads.V4) > Math.abs(peakLeads.V1),
  'V1 ' + peakLeads.V1.toFixed(5) + ' vs V4 ' + peakLeads.V4.toFixed(5));

/* ---------- report ---------- */
console.log('');
const w = 34;
for (const r of results) {
  const mark = r.ok ? 'PASS' : 'FAIL';
  console.log(
    mark.padEnd(5) +
    r.name.padEnd(w) +
    String(r.value).padEnd(22) +
    r.range
  );
}
console.log('');
console.log(pass + ' passed, ' + fail + ' failed');
if (fail > 0) process.exitCode = 1;
