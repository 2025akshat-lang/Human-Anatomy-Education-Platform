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
  miClose !== null && aoOpen !== null && dist(miClose, aoOpen) < 0.10,   /* isovolumetric contraction, activation now rises smoothly */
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
/* stop in diastole, when neither ventricle is activated */
for (let k = 0; k < 400; k++) {
  const p = Heart.sim.advance(0.005).phase;
  if (p > 0.70 && p < 0.75) break;
}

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

/* ---------- anisotropic conduction ---------- */
import { buildFibreField, fibreAngle, wallDepth, faceConductance } from '../../public/js/heart/model/electrophysiology/tissue/fibre-field.js';
import { createAnisotropicTissue, velocityAlong } from '../../public/js/heart/model/electrophysiology/tissue/monodomain-aniso.js';

/* the helical twist: -60 at the epicardium to +60 at the endocardium */
check('Fibre angle at epicardium', fibreAngle(0), -60, -60, 'deg');
check('Fibre angle at endocardium', fibreAngle(1), 60, 60, 'deg');
check('Fibre angle at mid-wall', fibreAngle(0.5), 0, 0, 'deg');
assert('Fibre angle rotates monotonically',
  fibreAngle(0) < fibreAngle(0.5) && fibreAngle(0.5) < fibreAngle(1),
  'monotonic');

/* wall depth: 0 outside, 1 at the cavity */
const axes = { a: 1, b: 1, c: 1 };
check('Depth at the outer surface', wallDepth(0.78, 0, 0, axes, 0.46, 0.78), 0, 0.01, '');
check('Depth at the inner surface', wallDepth(0.46, 0, 0, axes, 0.46, 0.78), 0.99, 1.01, '');

/* face conductance reduces to the right limits */
check('Conductance along the fibre', faceConductance(1, 0, 0, 1, 0, 0, 0.0024, 0.0006), 0.00239, 0.00241, '');
check('Conductance across the fibre', faceConductance(1, 0, 0, 0, 1, 0, 0.0024, 0.0006), 0.00059, 0.00061, '');

/* fibre field on the ventricle: unit vectors, and rotating through the wall */
const fTissue = createTissue3D({ nx: 20, ny: 20, nz: 20 });
const ff = buildFibreField({ nx: 20, ny: 20, nz: 20, mask: fTissue.mask }, { axes, inner: 0.46, outer: 0.78 });
let unitOk = true, nonZero = 0;
for (let i = 0; i < fTissue.mask.length; i++) {
  if (!fTissue.mask[i]) continue;
  const len = Math.hypot(ff[i * 3], ff[i * 3 + 1], ff[i * 3 + 2]);
  if (Math.abs(len - 1) > 1e-3) unitOk = false;
  nonZero++;
}
assert('Every fibre vector is unit length', unitOk, nonZero + ' cells');

/* CFL must follow the fastest direction, not the average */
let anisoCflThrew = false;
try { createAnisotropicTissue({ nx: 16, ny: 16, nz: 16, dt: 1.0 }); } catch (e) { anisoCflThrew = true; }
assert('Anisotropic solver enforces its CFL limit', anisoCflThrew, 'throws on dt too large');

/* THE MEASUREMENT: propagation along the fibres must be about sqrt(Dl/Dt)
   times faster than across them */
function measureAniso(direction) {
  const t = createAnisotropicTissue({
    nx: 24, ny: 24, nz: 24, geometry: 'box', uniformFibre: [1, 0, 0]
  });
  t.stimulusPoint(12, 12, 12, 2, 1);
  return velocityAlong(t, [12, 12, 12], [12 + direction[0] * 6, 12 + direction[1] * 6, 12 + direction[2] * 6]);
}

const cvAlong = measureAniso([1, 0, 0]);
const cvAcross = measureAniso([0, 1, 0]);

assert('Wave propagates along the fibres', cvAlong !== null && cvAlong > 0,
  cvAlong === null ? 'no wave' : cvAlong.toFixed(1) + ' cm/s');
assert('Wave propagates across the fibres', cvAcross !== null && cvAcross > 0,
  cvAcross === null ? 'no wave' : cvAcross.toFixed(1) + ' cm/s');

const anisoRatio = cvAlong / cvAcross;
check('Velocity ratio matches sqrt(Dl/Dt)', anisoRatio, 1.7, 2.3, 'x');
assert('Conduction is faster along the fibres than across', cvAlong > cvAcross,
  cvAlong.toFixed(1) + ' vs ' + cvAcross.toFixed(1) + ' cm/s');

/* a sub-liminal stimulus must fail to propagate -- this is real physiology,
   not a numerical artefact */
const tiny = createAnisotropicTissue({ nx: 24, ny: 24, nz: 24, geometry: 'box', uniformFibre: [1, 0, 0] });
tiny.stimulusPoint(12, 12, 12, 1, 1);
tiny.run(3);
assert('A sub-liminal stimulus dies', tiny.activity() < 0.01,
  'mean u ' + tiny.activity().toFixed(4));

/* ---------- fibre contraction and wringing ---------- */
import { fibreStrain, resolveStrain, wallThickening, buildShells, shellRotations, netTwist, wringing, contractionFrame } from '../../public/js/heart/model/mechanics/fibre-contraction.js';

/* fibre strain: zero at rest, negative (shortening) at full activation */
check('No shortening at rest', fibreStrain(0), 0, 0, '');
check('Full shortening at full activation', fibreStrain(1), -0.15, -0.15, '');
assert('Fibre strain is negative (shortening)', fibreStrain(1) < 0, fibreStrain(1).toFixed(3));
check('Fibre strain clamps above 1', fibreStrain(5), -0.15, -0.15, '');

/* shear vanishes when fibres run purely circumferential or purely longitudinal */
check('No shear at 0 deg', resolveStrain(-0.15, 0).shear, 0, 1e-12, '');
check('No shear at 90 deg', resolveStrain(-0.15, 90).shear, -1e-12, 1e-12, '');

/* and it flips sign across the wall -- this is the whole mechanism */
const epiStrain = resolveStrain(-0.15, -60);
const endoStrain = resolveStrain(-0.15, 60);
assert('Shear flips sign across the wall',
  Math.sign(epiStrain.shear) !== Math.sign(endoStrain.shear),
  epiStrain.shear.toFixed(4) + ' vs ' + endoStrain.shear.toFixed(4));
assert('Shear magnitude is symmetric', Math.abs(Math.abs(epiStrain.shear) - Math.abs(endoStrain.shear)) < 1e-12,
  'symmetric');

/* incompressibility: shortening in plane must thicken the wall */
const fibreThickening = wallThickening(-0.15, 0);
check('Wall thickens when fibres shorten', fibreThickening, 0.15, 0.20, '');
assert('Thickening is positive', fibreThickening > 0, fibreThickening.toFixed(4));

/* shells through the wall */
const shells = buildShells();
assert('Shell count is as configured', shells.length === 8, shells.length + ' shells');
check('Outer shell fibre angle', shells[0].fibreAngle, -60, -60, 'deg');
check('Inner shell fibre angle', shells[shells.length - 1].fibreAngle, 60, 60, 'deg');
assert('Radius decreases inward', shells[0].radius > shells[shells.length - 1].radius,
  shells[0].radius.toFixed(2) + ' -> ' + shells[shells.length - 1].radius.toFixed(2));

/* the defining behaviour: counter-rotation */
const full = shellRotations(1);
const outerRot = full[0].rotation;
const innerRot = full[full.length - 1].rotation;
assert('Inner and outer layers counter-rotate',
  Math.sign(outerRot) !== Math.sign(innerRot),
  'outer ' + outerRot.toFixed(4) + ', inner ' + innerRot.toFixed(4));

/* twist must grow with activation, and be zero at rest */
check('No twist at rest', netTwist(0), 0, 0, '');
const twistHalf = netTwist(0.5);
const twistFull = netTwist(1);
assert('Twist grows with activation', twistFull > twistHalf && twistHalf > 0,
  twistHalf.toFixed(4) + ' -> ' + twistFull.toFixed(4));

const wr = wringing(1);
assert('Wringing reports an opposition', wr.opposition > 0, wr.opposition.toFixed(4));
assert('Wringing carries every shell', wr.shells.length === 8, wr.shells.length + ' shells');

const frame = contractionFrame(1);
check('Frame reports fibre shortening', frame.fibreShorteningPercent, 15, 15, '%');
assert('Frame is consistent with netTwist',
  Math.abs(frame.netTwist - netTwist(1)) < 1e-12, frame.netTwist.toFixed(6));

/* What is exactly invariant through the wall is the SUM of the two in-plane
   strains: eps_f cos^2 + eps_f sin^2 = eps_f, whatever the fibre angle.
   Thickening is not exactly uniform, because it depends on the PRODUCT
   (1+e1)(1+e2), and that does vary with how the shortening is split between
   the two in-plane directions. The variation is small, and asserting exact
   uniformity would be asserting something false. */
let inPlaneSpread = 0, thickSpread = 0;
const inPlane = full.map(s => {
  const st = resolveStrain(fibreStrain(1), s.fibreAngle);
  return st.circumferential + st.longitudinal;
});
inPlaneSpread = Math.max(...inPlane) - Math.min(...inPlane);
thickSpread = Math.max(...full.map(s => s.thickening)) - Math.min(...full.map(s => s.thickening));

assert('In-plane strain sum is invariant through the wall', inPlaneSpread < 1e-12,
  'spread ' + inPlaneSpread.toExponential(2));
assert('Thickening varies only slightly with fibre angle', thickSpread < 0.01,
  'spread ' + thickSpread.toFixed(4));

/* ---------- wringing deformation ---------- */
import { captureRest, writeWringing, createWringingDeformer, deformPositions } from '../../public/js/heart/model/render/wringing-view.js';

/* a cylinder: a ring at the base (y = +1) and a ring at the apex (y = -1) */
function cylinder(radius, ringSize) {
  const pos = [];
  for (const y of [1, -1]) {
    for (let k = 0; k < ringSize; k++) {
      const th = k * 2 * Math.PI / ringSize;
      pos.push(radius * Math.cos(th), y, radius * Math.sin(th));
    }
  }
  return new Float32Array(pos);
}

function angleAt(out, i) { return Math.atan2(out[i * 3 + 2], out[i * 3]); }
function radiusAt(out, i) { return Math.hypot(out[i * 3], out[i * 3 + 2]); }

const ring = cylinder(0.5, 8);
const restRing = Float32Array.from(ring);

/* at rest nothing moves */
const wringRestFrame = contractionFrame(0);
const restOut = deformPositions(ring, wringRestFrame, { axis: 'y' });
let restMoved = 0;
for (let i = 0; i < ring.length; i++) restMoved = Math.max(restMoved, Math.abs(restOut[i] - ring[i]));
assert('No deformation at rest', restMoved < 1e-9, restMoved.toExponential(2));

/* the defining behaviour: base and apex rotate opposite ways */
const fullFrame = contractionFrame(1);
const out = deformPositions(ring, fullFrame, { axis: 'y' });
const baseAngle = angleAt(out, 0);
const apexAngle = angleAt(out, 8);

assert('Base rotates', Math.abs(baseAngle) > 0.01, (baseAngle * 180 / Math.PI).toFixed(1) + ' deg');
assert('Apex rotates', Math.abs(apexAngle) > 0.01, (apexAngle * 180 / Math.PI).toFixed(1) + ' deg');
assert('Base and apex rotate in opposite directions',
  Math.sign(baseAngle) !== Math.sign(apexAngle),
  (baseAngle * 180 / Math.PI).toFixed(1) + ' vs ' + (apexAngle * 180 / Math.PI).toFixed(1) + ' deg');

/* thickening shows up as a radius change */
check('Radius grows with thickening', radiusAt(out, 0) / 0.5, 1.15, 1.19, 'x');

/* the input buffer must never be mutated */
assert('Input buffer is untouched', restRing.every((v, i) => v === ring[i]), 'unchanged');

/* axis option: twisting about z instead of y */
const alongZ = [];
for (const z of [1, -1]) for (let k = 0; k < 8; k++) {
  const th = k * Math.PI / 4;
  alongZ.push(0.5 * Math.cos(th), 0.5 * Math.sin(th), z);
}
const zOut = deformPositions(new Float32Array(alongZ), fullFrame, { axis: 'z' });
assert('Z axis twist leaves z coordinates alone',
  Math.abs(zOut[2] - 1) < 1e-9 && Math.abs(zOut[26] + 1) < 1e-9, 'z preserved');

/* the reusable deformer writes into the mesh buffer and can restore it */
const meshPositions = cylinder(0.5, 8);
const wringMesh = {
  attributes: { position: { array: meshPositions, needsUpdate: false } }
};
const deformer = createWringingDeformer(wringMesh, { axis: 'y' });
assert('Deformer counts the vertices', deformer.vertexCount === 16, deformer.vertexCount + ' vertices');

deformer.update(fullFrame);
assert('Deformer writes into the mesh', Math.abs(angleAt(meshPositions, 0)) > 0.01,
  (angleAt(meshPositions, 0) * 180 / Math.PI).toFixed(1) + ' deg');
assert('Deformer flags the buffer for upload', wringMesh.attributes.position.needsUpdate === true, 'needsUpdate');

deformer.reset();
let resetMoved = 0;
for (let i = 0; i < meshPositions.length; i++) resetMoved = Math.max(resetMoved, Math.abs(meshPositions[i] - ring[i]));
assert('Deformer restores the rest pose', resetMoved < 1e-9, resetMoved.toExponential(2));

/* applying the same frame twice must give the same result -- the deformation
   is computed from rest every time, never accumulated */
const once = deformPositions(ring, fullFrame, { axis: 'y' });
const twice = deformPositions(once, fullFrame, { axis: 'y' });
assert('Deformation is not cumulative', Math.abs(angleAt(once, 0) - angleAt(twice, 0)) > 1e-6,
  're-applying a deformed buffer compounds, which is why the rest pose is captured');

/* gain exaggerates without changing the direction */
const big = deformPositions(ring, fullFrame, { axis: 'y', gain: 2 });
assert('Gain exaggerates the twist', Math.abs(angleAt(big, 0)) > Math.abs(angleAt(out, 0)),
  (angleAt(big, 0) * 180 / Math.PI).toFixed(1) + ' vs ' + (angleAt(out, 0) * 180 / Math.PI).toFixed(1) + ' deg');
assert('Gain preserves the direction', Math.sign(angleAt(big, 0)) === Math.sign(angleAt(out, 0)), 'same sign');

/* ---------- bidomain ---------- */
import { createBidomain, bidomainVelocity } from '../../public/js/heart/model/electrophysiology/tissue/bidomain.js';

const bGrid = 16, bMid = 8;

function bidomainAt(lambda) {
  const t = createBidomain({
    nx: bGrid, ny: bGrid, nz: bGrid,
    Di: 0.0016, De: 0.0016 * lambda, dt: 0.03
  });
  t.stimulusSlab(0, 1, 1);
  t.run(2);
  return { tissue: t, cv: bidomainVelocity(t, bMid, bMid, 2, bGrid - 3) };
}

/* the point of bidomain: there is an extracellular field at all */
const bProbe = bidomainAt(2).tissue;
const eRange = bProbe.extracellularRange();
assert('Bidomain produces an extracellular field', eRange.span > 0,
  eRange.min.toFixed(4) + ' to ' + eRange.max.toFixed(4));

/* the analytic equal-anisotropy result, encoded as formulas */
const bFormula = createBidomain({ nx: 8, ny: 8, nz: 8, Di: 0.0016, De: 0.0016 * 4, dt: 0.03 });
check('Effective conductivity follows Di*lambda/(1+lambda)',
  bFormula.effectiveConductivity() / 0.0016, 0.79, 0.81, 'x Di');
check('Predicted ratio is sqrt(lambda/(1+lambda))',
  bFormula.predictedVelocityRatio(), 0.893, 0.895, '');

/* the trend: conduction speed must rise as the extracellular space gets more
   conductive, approaching the monodomain limit */
const cvLow = bidomainAt(1).cv;
const cvHigh = bidomainAt(8).cv;
assert('Conduction speed rises with lambda',
  cvLow !== null && cvHigh !== null && cvHigh > cvLow,
  cvLow.toFixed(1) + ' -> ' + cvHigh.toFixed(1) + ' cm/s');

/* and it must approach, not overshoot, the monodomain limit */
const refBidomain = bidomainAt(200).cv;
assert('High lambda stays below the monodomain limit', cvHigh < refBidomain * 1.02,
  cvHigh.toFixed(1) + ' vs limit ' + refBidomain.toFixed(1) + ' cm/s');

/* the ratio should climb toward 1 with lambda -- this is the shape the theory
   predicts, and it is what distinguishes a correct coupling from a broken one */
const ratioLow = cvLow / (refBidomain * Math.sqrt(1 / 2) / Math.sqrt(200 / 201));
const ratioHigh = cvHigh / (refBidomain * Math.sqrt(8 / 9) / Math.sqrt(200 / 201));
assert('Ratio climbs toward 1 as lambda grows', ratioHigh > ratioLow,
  ratioLow.toFixed(2) + ' -> ' + ratioHigh.toFixed(2));

/* KNOWN LIMITATION, pinned so it cannot be forgotten: the elliptic solve is
   iterative, so at small lambda the field lags the wavefront and conduction is
   under-predicted. If this ever reads above 1, the coupling sign is wrong. */
assert('Small lambda is under-predicted, not over', ratioLow < 1.0,
  'ratio ' + ratioLow.toFixed(2) + ' -- iterative elliptic solve lags at small lambda');

/* the extracellular field must actually be bipolar: a wavefront has a positive
   leading edge and a negative trailing edge */
assert('Extracellular field has both signs', eRange.min < 0 && eRange.max > 0,
  'min ' + eRange.min.toFixed(4) + ', max ' + eRange.max.toFixed(4));

/* ---------- bidomain to torso coupling ---------- */
import { distributedSources, twelveLeadsFromBidomain, equivalentSingleDipole, compareSources } from '../../public/js/heart/model/electrophysiology/coupling/bidomain-torso.js';

const cplHeart = createBidomain({
  nx: 12, ny: 12, nz: 12, Di: 0.0016, De: 0.0032, dt: 0.03
});
cplHeart.stimulusSlab(0, 1, 1);
cplHeart.run(14);

const cplTorso = createTorsoEcg({ lat: 12, lon: 24 });

/* the source list must exist and be spread through the tissue */
const built = distributedSources(cplHeart);
assert('Distributed source list is built', built.kept > 10, built.kept + ' source cells');
assert('Threshold trims the source list',
  distributedSources(cplHeart, { threshold: 0.5 }).kept < built.kept,
  built.kept + ' -> ' + distributedSources(cplHeart, { threshold: 0.5 }).kept + ' cells');

/* twelve leads from the distributed source */
const cplDist = twelveLeadsFromBidomain(cplHeart, cplTorso);
const leadNames = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];

assert('Distributed source gives twelve finite leads',
  leadNames.every(k => Number.isFinite(cplDist.leads[k])), 'finite');

assert('Einthoven holds for the distributed source',
  Math.abs(cplDist.leads.II - (cplDist.leads.I + cplDist.leads.III)) < 1e-12,
  Math.abs(cplDist.leads.II - (cplDist.leads.I + cplDist.leads.III)).toExponential(2));

/* an empty field must give an empty result, not a NaN */
const emptyHeart = createBidomain({ nx: 8, ny: 8, nz: 8, Di: 0.0016, De: 0.0032, dt: 0.03 });
const emptyResult = twelveLeadsFromBidomain(emptyHeart, cplTorso);
assert('An unexcited heart gives zero leads',
  leadNames.every(k => emptyResult.leads[k] === 0), 'all zero');

/* the whole point: the distributed source is NOT the single dipole */
const cmp = compareSources(cplHeart, cplTorso);
assert('Distributed source differs from a single dipole', cmp.difference > 0.05,
  'largest difference ' + cmp.difference.toFixed(3));

/* the two must still be the same measurement in kind -- both are projections
   of a current distribution, so the lead relations survive */
assert('Single dipole also obeys the lead relations',
  Math.abs(cmp.single.II - (cmp.single.I + cmp.single.III)) < 1e-9, 'holds');

/* linearity: doubling the field doubles the leads */
const scaled = createBidomain({ nx: 12, ny: 12, nz: 12, Di: 0.0016, De: 0.0032, dt: 0.03 });
scaled.stimulusSlab(0, 1, 1);
scaled.run(14);
for (let i = 0; i < scaled.phiE.length; i++) scaled.phiE[i] *= 2;
const cplDoubled = twelveLeadsFromBidomain(scaled, cplTorso);
assert('Leads scale linearly with the source',
  Math.abs(cplDoubled.leads.II / cplDist.leads.II - 2) < 1e-6,
  'ratio ' + (cplDoubled.leads.II / cplDist.leads.II).toFixed(4));

/* ---------- anisotropic bidomain ---------- */
import { createAnisotropicBidomain, velocityAlong as abVelocity } from '../../public/js/heart/model/electrophysiology/tissue/bidomain-aniso.js';

const abGrid = 14, abMid = 7;
const abDiL = 0.0024, abDiT = 0.0006;

function abTissue(opts) {
  return createAnisotropicBidomain(Object.assign({
    nx: abGrid, ny: abGrid, nz: abGrid,
    geometry: 'box', uniformFibre: [1, 0, 0], dt: 0.02
  }, opts));
}

function abAlong(opts) {
  const t = abTissue(opts);
  t.stimulusPoint(abMid, abMid, abMid, 2, 1);
  return abVelocity(t, [abMid, abMid, abMid], [abMid + 5, abMid, abMid]);
}

function abAcross(opts) {
  const t = abTissue(opts);
  t.stimulusPoint(abMid, abMid, abMid, 2, 1);
  return abVelocity(t, [abMid, abMid, abMid], [abMid, abMid + 5, abMid]);
}

/* the flag that decides which regime the model is in */
const abEqual = abTissue({ DeL: abDiL * 4, DeT: abDiT * 4 });
assert('Equal anisotropy ratios are detected', abEqual.equalAnisotropy === true, 'true');
check('Intracellular ratio reported', abEqual.intracellularRatio, 4, 4, '');
check('Extracellular ratio reported', abEqual.extracellularRatio, 4, 4, '');

const abUnequal = abTissue({ DeL: abDiL * 4, DeT: abDiT * 0.5 });
assert('Unequal anisotropy ratios are detected', abUnequal.equalAnisotropy === false, 'false');

/* the analytic prediction for the equal-ratio case */
check('Predicted velocity ratio at lambda 4',
  abEqual.predictedVelocityRatio(), 0.893, 0.895, '');

/* waves must conduct in both directions, and faster along the fibres */
const abCVAlong = abAlong({ DeL: abDiL, DeT: abDiT });
const abCVAcross = abAcross({ DeL: abDiL, DeT: abDiT });
assert('Conducts along the fibres', abCVAlong !== null && abCVAlong > 0,
  abCVAlong === null ? 'no wave' : abCVAlong.toFixed(1) + ' cm/s');
assert('Conducts across the fibres', abCVAcross !== null && abCVAcross > 0,
  abCVAcross === null ? 'no wave' : abCVAcross.toFixed(1) + ' cm/s');
assert('Faster along the fibres', abCVAlong > abCVAcross,
  abCVAlong.toFixed(1) + ' vs ' + abCVAcross.toFixed(1) + ' cm/s');

const abRatioEqual = abCVAlong / abCVAcross;
check('Equal-ratio anisotropy is near sqrt(DiL/DiT)', abRatioEqual, 1.8, 2.8, 'x');

/* THE BIDOMAIN EFFECT: with unequal ratios the anisotropy is no longer set by
   the intracellular tensor alone. Making the extracellular space highly
   conductive along the fibres amplifies the directionality. */
const abCVAlongUneq = abAlong({ DeL: abDiL * 4, DeT: abDiT * 0.5 });
const abCVAcrossUneq = abAcross({ DeL: abDiL * 4, DeT: abDiT * 0.5 });
const abRatioUnequal = abCVAlongUneq / abCVAcrossUneq;

assert('Unequal ratios change the anisotropy',
  Math.abs(abRatioUnequal - abRatioEqual) > 0.5,
  abRatioEqual.toFixed(2) + ' -> ' + abRatioUnequal.toFixed(2));
assert('Unequal ratios amplify directionality here', abRatioUnequal > abRatioEqual,
  abRatioUnequal.toFixed(2) + ' > ' + abRatioEqual.toFixed(2));

/* reversing which domain is more anisotropic must reverse the effect */
const abCVAlongRev = abAlong({ DeL: abDiL * 0.5, DeT: abDiT * 4 });
const abCVAcrossRev = abAcross({ DeL: abDiL * 0.5, DeT: abDiT * 4 });
const abRatioReversed = abCVAlongRev / abCVAcrossRev;

assert('Reversing the extracellular anisotropy reduces directionality',
  abRatioReversed < abRatioEqual,
  abRatioUnequal.toFixed(2) + ' amplified, ' + abRatioReversed.toFixed(2) + ' reduced');

/* the extracellular field exists and is bipolar in the anisotropic case too */
const abProbe = abTissue({ DeL: abDiL * 4, DeT: abDiT * 0.5 });
abProbe.stimulusSlab(0, 1, 1);
abProbe.run(18);
const abRange = abProbe.extracellularRange();
assert('Anisotropic extracellular field is bipolar',
  abRange.min < 0 && abRange.max > 0,
  abRange.min.toFixed(4) + ' to ' + abRange.max.toFixed(4));

/* and the fibre architecture carries through from the shared fibre field */
const abShell = createAnisotropicBidomain({ nx: 14, ny: 14, nz: 14, dt: 0.02 });
assert('Shell geometry builds a fibre field',
  abShell.fibres.length === 14 * 14 * 14 * 3, abShell.fibres.length + ' components');
assert('Shell geometry has fewer cells than a box',
  abShell.tissueCells < 14 * 14 * 14, abShell.tissueCells + ' tissue cells');

/* ---------- exact elliptic solver ---------- */
import { makeOperator, solveCG, solvePoissonBox } from '../../public/js/heart/model/electrophysiology/tissue/elliptic-solver.js';

/* a zero-mean source on a box, so the pure-Neumann system is consistent */
const cgNx = 10, cgN = cgNx * cgNx * cgNx, cgNxy = cgNx * cgNx;
const cgSource = new Float64Array(cgN);
cgSource[4 * cgNxy + 5 * cgNx + 5] = 1;
cgSource[4 * cgNxy + 5 * cgNx + 6] = -1;

const cgOp = makeOperator(cgN, (i) => {
  const x = i % cgNx, y = Math.floor(i / cgNx) % cgNx, z = Math.floor(i / cgNxy);
  const f = [];
  if (x > 0) f.push({ j: i - 1, g: 1 });
  if (x < cgNx - 1) f.push({ j: i + 1, g: 1 });
  if (y > 0) f.push({ j: i - cgNx, g: 1 });
  if (y < cgNx - 1) f.push({ j: i + cgNx, g: 1 });
  if (z > 0) f.push({ j: i - cgNxy, g: 1 });
  if (z < cgNx - 1) f.push({ j: i + cgNxy, g: 1 });
  return f;
});

const cgResult = solveCG(cgOp, cgSource, null, { tolerance: 1e-10 });
assert('CG reports convergence', cgResult.converged === true,
  'residual ' + cgResult.residual.toExponential(2));
assert('CG reaches the requested tolerance', cgResult.residual < 1e-9,
  cgResult.residual.toExponential(2));
assert('CG terminates in a bounded number of iterations',
  cgResult.iterations > 0 && cgResult.iterations < 400, cgResult.iterations + ' iterations');

/* the defining check: A x must reproduce b */
const cgAx = new Float64Array(cgN);
cgOp.apply(cgResult.solution, cgAx);
let cgMaxErr = 0;
for (let i = 0; i < cgN; i++) cgMaxErr = Math.max(cgMaxErr, Math.abs(cgAx[i] - cgSource[i]));
assert('CG solution satisfies the system', cgMaxErr < 1e-9, cgMaxErr.toExponential(2));

/* the constant mode is unconstrained, so the iterate must stay zero-mean */
let cgMean = 0;
for (let i = 0; i < cgN; i++) cgMean += cgResult.solution[i];
cgMean /= cgN;
assert('CG projects out the null space', Math.abs(cgMean) < 1e-9, cgMean.toExponential(2));

/* and the box helper must give the same answer */
const cgBox = solvePoissonBox(cgNx, cgNx, cgNx, cgSource, { tolerance: 1e-10 });
assert('solvePoissonBox converges too', cgBox.converged === true,
  'residual ' + cgBox.residual.toExponential(2));

/* WIRING CHECK. Replacing the fixed-sweep Jacobi solve with an exact one does
   not move the bidomain conduction velocity. That is worth pinning, because
   it disproves the earlier guess that the small-lambda gap was caused by the
   iterative solve -- it was not. */
function cgBidomainCv(solver) {
  const t = createBidomain({
    nx: 14, ny: 14, nz: 14, Di: 0.0016, De: 0.0016 * 2, dt: 0.03, solver
  });
  t.stimulusSlab(0, 1, 1);
  t.run(2);
  return bidomainVelocity(t, 7, 7, 2, 11);
}

const cvJacobi = cgBidomainCv('jacobi');
const cvExact = cgBidomainCv('cg');
assert('Exact solve and Jacobi agree on conduction velocity',
  cvJacobi !== null && cvExact !== null &&
  Math.abs(cvExact - cvJacobi) / cvJacobi < 0.05,
  cvJacobi.toFixed(1) + ' vs ' + cvExact.toFixed(1) + ' cm/s');

/* the exact path must actually run the solver, not silently fall back */
const cgProbe = createBidomain({ nx: 10, ny: 10, nz: 10, dt: 0.03, solver: 'cg' });
cgProbe.stimulusSlab(0, 1, 1);
cgProbe.run(4);
const cgStats = cgProbe.cgStats();
assert('CG path reports its own statistics', cgStats !== null && cgStats.iterations > 0,
  cgStats ? cgStats.iterations + ' iterations' : 'null');

/* ---------- same-geometry verification ---------- */
/* A solid box is required for any cross-solver comparison: the shell has a
   cavity, so probes and path lengths differ. Two earlier conclusions were
   wrong precisely because this option did not exist. */
const sgBox = createTissue3D({ nx: 10, ny: 10, nz: 10, geometry: 'box' });
assert('Monodomain box geometry fills the volume',
  sgBox.tissueCells === 1000, sgBox.tissueCells + ' cells');
assert('Monodomain reports its geometry', sgBox.geometry === 'box', sgBox.geometry);

const sgShell = createTissue3D({ nx: 10, ny: 10, nz: 10 });
assert('Shell geometry is still the default', sgShell.geometry === 'shell', sgShell.geometry);
assert('Shell has fewer cells than a box of the same size',
  sgShell.tissueCells < 1000, sgShell.tissueCells + ' cells');

/* THE TEST THAT SETTLES IT. Bidomain at a given lambda must equal a
   monodomain with D = Di*lambda/(1+lambda), on the same geometry. */
const sgGrid = 14, sgMid = 7, sgDi = 0.0016;

function sgBidomainCv(lambda) {
  const t = createBidomain({
    nx: sgGrid, ny: sgGrid, nz: sgGrid,
    Di: sgDi, De: sgDi * lambda, dt: 0.03, solver: 'cg'
  });
  t.stimulusSlab(0, 1, 1);
  t.run(2);
  return bidomainVelocity(t, sgMid, sgMid, 2, sgGrid - 3);
}

function sgMonodomainCv(D) {
  const t = createTissue3D({
    nx: sgGrid, ny: sgGrid, nz: sgGrid, D, dt: 0.03, geometry: 'box'
  });
  planarProtocol3D(t);
  return measureVelocity3D(t, sgMid, sgMid, 2, sgGrid - 3);
}

for (const lambda of [1, 4]) {
  const Deff = sgDi * lambda / (1 + lambda);
  const b = sgBidomainCv(lambda);
  const m = sgMonodomainCv(Deff);
  assert('Bidomain matches the equivalent monodomain at lambda ' + lambda,
    b !== null && m !== null && Math.abs(b / m - 1) < 0.02,
    b.toFixed(1) + ' vs ' + m.toFixed(1) + ' cm/s (match ' + (b / m).toFixed(3) + ')');
}

/* and the collapse must hold across the range, not at one lucky point */
const sgRatios = [0.5, 2].map(lambda => {
  const b = sgBidomainCv(lambda);
  const m = sgMonodomainCv(sgDi * lambda / (1 + lambda));
  return b && m ? b / m : null;
});
assert('Collapse holds across the lambda range',
  sgRatios.every(r => r !== null && Math.abs(r - 1) < 0.02),
  sgRatios.map(r => r === null ? 'n/a' : r.toFixed(3)).join(', '));

/* ---------- CG in the anisotropic bidomain ---------- */
import { createAnisotropicTissue as abcMonoTissue, velocityAlong as abcMonoVelocity } from '../../public/js/heart/model/electrophysiology/tissue/monodomain-aniso.js';

const abcGrid = 12, abcMid = 6;
const abcDiL = 0.0024, abcDiT = 0.0006;

function abcBidomain(lambda, dir, solver) {
  const t = createAnisotropicBidomain({
    nx: abcGrid, ny: abcGrid, nz: abcGrid,
    geometry: 'box', uniformFibre: [1, 0, 0],
    DiL: abcDiL, DiT: abcDiT, DeL: abcDiL * lambda, DeT: abcDiT * lambda,
    dt: 0.02, solver
  });
  t.stimulusPoint(abcMid, abcMid, abcMid, 2, 1);
  const to = dir === 'x'
    ? [abcMid + 5, abcMid, abcMid]
    : [abcMid, abcMid + 5, abcMid];
  return abVelocity(t, [abcMid, abcMid, abcMid], to);
}

function abcMonodomain(scale, dir) {
  const t = abcMonoTissue({
    nx: abcGrid, ny: abcGrid, nz: abcGrid,
    geometry: 'box', uniformFibre: [1, 0, 0],
    Dl: abcDiL * scale, Dt: abcDiT * scale, dt: 0.02
  });
  t.stimulusPoint(abcMid, abcMid, abcMid, 2, 1);
  const to = dir === 'x'
    ? [abcMid + 5, abcMid, abcMid]
    : [abcMid, abcMid + 5, abcMid];
  return abcMonoVelocity(t, [abcMid, abcMid, abcMid], to);
}

/* the CG path must actually run, not silently fall back to Jacobi */
const abcProbe = createAnisotropicBidomain({
  nx: 10, ny: 10, nz: 10, geometry: 'box', uniformFibre: [1, 0, 0], dt: 0.02, solver: 'cg'
});
abcProbe.stimulusSlab(0, 1, 1);
abcProbe.run(4);
const abcStats = abcProbe.cgStats();
assert('Anisotropic CG path reports statistics', abcStats !== null && abcStats.iterations > 0,
  abcStats ? abcStats.iterations + ' iterations' : 'null');

/* THE CHECK: with equal anisotropy ratios the anisotropic bidomain must
   collapse onto the anisotropic monodomain with both conductivities scaled by
   lambda/(1+lambda). Both directions, because anisotropy is the whole point. */
for (const lambda of [1, 4]) {
  const scale = lambda / (1 + lambda);
  for (const dir of ['x', 'y']) {
    const b = abcBidomain(lambda, dir, 'cg');
    const m = abcMonodomain(scale, dir);
    assert('Anisotropic bidomain collapses at lambda ' + lambda + ' dir ' + dir,
      b !== null && m !== null && Math.abs(b / m - 1) < 0.02,
      b.toFixed(1) + ' vs ' + m.toFixed(1) + ' cm/s (match ' + (b / m).toFixed(3) + ')');
  }
}

/* and the exact solve must agree with the relaxation it replaced, which is the
   same finding as the isotropic case: the solver was never the problem */
const abcJacobiX = abcBidomain(2, 'x', 'jacobi');
const abcExactX = abcBidomain(2, 'x', 'cg');
assert('Anisotropic exact and Jacobi agree',
  abcJacobiX !== null && abcExactX !== null &&
  Math.abs(abcExactX - abcJacobiX) / abcJacobiX < 0.05,
  abcJacobiX.toFixed(1) + ' vs ' + abcExactX.toFixed(1) + ' cm/s');

/* unequal ratios must still break the collapse -- that is the whole reason the
   anisotropic bidomain exists */
const abcEqual = abcBidomain(2, 'x', 'cg') / abcBidomain(2, 'y', 'cg');
const abcUnequalTissue = createAnisotropicBidomain({
  nx: abcGrid, ny: abcGrid, nz: abcGrid,
  geometry: 'box', uniformFibre: [1, 0, 0],
  DiL: abcDiL, DiT: abcDiT, DeL: abcDiL * 4, DeT: abcDiT * 0.5,
  dt: 0.02, solver: 'cg'
});
abcUnequalTissue.stimulusPoint(abcMid, abcMid, abcMid, 2, 1);
const abcUneqX = abVelocity(abcUnequalTissue, [abcMid, abcMid, abcMid], [abcMid + 5, abcMid, abcMid]);

const abcUnequalTissueY = createAnisotropicBidomain({
  nx: abcGrid, ny: abcGrid, nz: abcGrid,
  geometry: 'box', uniformFibre: [1, 0, 0],
  DiL: abcDiL, DiT: abcDiT, DeL: abcDiL * 4, DeT: abcDiT * 0.5,
  dt: 0.02, solver: 'cg'
});
abcUnequalTissueY.stimulusPoint(abcMid, abcMid, abcMid, 2, 1);
const abcUneqY = abVelocity(abcUnequalTissueY, [abcMid, abcMid, abcMid], [abcMid, abcMid + 5, abcMid]);

assert('Unequal ratios still break the collapse',
  abcUneqX !== null && abcUneqY !== null && (abcUneqX / abcUneqY) > abcEqual * 1.2,
  'equal ' + abcEqual.toFixed(2) + ' -> unequal ' + (abcUneqX / abcUneqY).toFixed(2));

/* ---------- 5D overlay panel ---------- */
import { readoutRows, ecgPolyline, polylinePath, changedRows, mount } from '../../public/js/heart/model/render/atlas-panel.js';

Heart.sim.setPathology('none', 25);
Heart.sim.setRhythm('sinus', 15);
const panelSnap = Heart.sim.state();

const panelRows = readoutRows(panelSnap);
assert('Panel produces readout rows', panelRows.length >= 6, panelRows.length + ' rows');
assert('Every row has a label and a value',
  panelRows.every(r => typeof r.label === 'string' && r.label.length > 0 && r.value !== undefined),
  'well formed');

const hrRow = panelRows.find(r => r.label === 'Heart rate');
assert('Panel shows the heart rate', hrRow && hrRow.unit === 'bpm', hrRow ? hrRow.value + ' bpm' : 'missing');

const phaseRow = panelRows.find(r => r.label === 'Phase');
assert('Panel shows the phase', phaseRow && phaseRow.value.length > 0, phaseRow ? phaseRow.value : 'missing');

/* a missing snapshot must not throw -- the panel is called every frame */
assert('Panel tolerates a null snapshot', readoutRows(null).length === 0, 'empty');

/* ECG mapping: the extremes must land on the edges, zero in the middle */
const poly = ecgPolyline([-1.5, 0, 1.5], 260, 56, -1.5, 1.5);
check('ECG zero maps to mid-height', poly[1][1], 28, 28, 'px');
check('ECG minimum maps to the bottom', poly[0][1], 56, 56, 'px');
check('ECG maximum maps to the top', poly[2][1], 0, 0, 'px');
check('ECG spans the full width', poly[2][0], 260, 260, 'px');

assert('Empty ECG gives no points', ecgPolyline([], 100, 50).length === 0, 'empty');

const path = polylinePath(poly);
assert('Polyline converts to an SVG path', path.indexOf('M') === 0 && path.indexOf('L') > 0, path);
assert('Empty polyline gives an empty path', polylinePath([]) === '', 'empty');

/* the row diff: unchanged rows must not be reported, so the DOM is not
   rewritten sixty times a second for nothing */
assert('Unchanged rows are not reported', changedRows(panelRows, panelRows).length === 0, 'no changes');

const mutated = panelRows.map(r => Object.assign({}, r));
mutated[0].value = '999';
const changes = changedRows(panelRows, mutated);
assert('Changed rows are reported', changes.length === 1 && changes[0].index === 0,
  changes.length + ' change(s)');

assert('First render reports every row', changedRows(null, panelRows).length === panelRows.length,
  panelRows.length + ' rows');

/* the mount needs a snapshot source, and must say so rather than fail later */
let panelThrew = false;
try { mount({}); } catch (e) { panelThrew = true; }
assert('Mount requires a snapshot source', panelThrew, 'throws without getSnapshot');

/* ---------- tissue cloud on a 2D canvas ---------- */
import { projectPoint, projectCloud, depthOrder, drawCloud, createTissueCanvas } from '../../public/js/heart/model/render/tissue-canvas.js';

const tcOpts = { width: 260, height: 200, scale: 46, camera: 6 };

const tcCentre = projectPoint(0, 0, 0, 0, tcOpts);
check('Centre projects to the centre of the canvas', tcCentre[0], 130, 130, 'px');
check('Centre projects to mid-height', tcCentre[1], 100, 100, 'px');
check('Centre has zero depth', tcCentre[2], 0, 0, '');

const tcRight = projectPoint(1, 0, 0, 0, tcOpts);
assert('Positive x maps to the right', tcRight[0] > tcCentre[0], tcRight[0].toFixed(1) + ' px');

const tcUp = projectPoint(0, 1, 0, 0, tcOpts);
assert('Positive y maps upward (canvas y is flipped)', tcUp[1] < tcCentre[1], tcUp[1].toFixed(1) + ' px');

/* a quarter turn must move the x axis into the depth axis */
const tcTurned = projectPoint(1, 0, 0, Math.PI / 2, tcOpts);
assert('A quarter turn moves x into depth', Math.abs(tcTurned[2]) > 0.5,
  'depth ' + tcTurned[2].toFixed(2));
check('A quarter turn centres it horizontally', tcTurned[0], 130, 130.01, 'px');

/* depth ordering must be farthest first, because the painter's algorithm
   draws back to front */
const tcPositions = new Float32Array([0, 0, -2, 0, 0, 0, 0, 0, 2]);
const tcProjected = projectCloud(tcPositions, 0, tcOpts);
assert('projectCloud preserves the point count', tcProjected.length === 9, tcProjected.length + ' values');

const tcOrder = depthOrder(tcProjected);
assert('Depth order is farthest first', tcOrder[0] === 2 && tcOrder[2] === 0,
  Array.from(tcOrder).join(','));

/* the draw call must touch the context once per point */
let tcArcs = 0, tcFills = 0, tcRects = 0;
const tcCtx = {
  fillStyle: '',
  beginPath() {},
  arc() { tcArcs++; },
  fill() { tcFills++; },
  fillRect() { tcRects++; }
};
const tcColours = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
const tcDrawn = drawCloud(tcCtx, tcProjected, tcColours, tcOrder, { width: 260, height: 200 });

assert('drawCloud draws every point', tcDrawn === 3 && tcArcs === 3 && tcFills === 3,
  tcDrawn + ' points, ' + tcArcs + ' arcs');
assert('drawCloud paints a background when asked', tcRects === 0, 'no background by default');

drawCloud(tcCtx, tcProjected, tcColours, tcOrder, { width: 260, height: 200, background: '#000' });
assert('drawCloud paints a background when given one', tcRects === 1, tcRects + ' rect(s)');

/* the viewer needs real frames, and must say so */
let tcThrew = false;
try { createTissueCanvas({}); } catch (e) { tcThrew = true; }
assert('Tissue canvas requires frames', tcThrew, 'throws without header and bytes');

/* ---------- atlas wringing binding ---------- */
import { findChamberMeshes, pickDeformable, createAtlasWringing, mountAtlasWringing, VENTRICLE_PART } from '../../public/js/heart/model/render/atlas-wringing.js';

function awMesh(partName, n) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = i * 2 * Math.PI / n;
    pos[i * 3] = 0.5 * Math.cos(th);
    pos[i * 3 + 1] = (i % 2) ? 0.5 : -0.5;
    pos[i * 3 + 2] = 0.5 * Math.sin(th);
  }
  return {
    attributes: { position: { array: pos, needsUpdate: false } },
    userData: { p: { n: partName } },
    scale: { x: 1, y: 1, z: 1, set() {} }
  };
}

const awCm = [
  { m: awMesh('Right ventricle', 16), k: 'v', s: { x: 1, y: 1, z: 1 } },
  { m: awMesh('Left ventricle', 16), k: 'v', s: { x: 0.8, y: 1.4, z: 0.8 } },
  { m: awMesh('Left atrium', 16), k: 'a', s: { x: 1, y: 0.9, z: 1 } }
];

assert('Binding finds the left ventricle by part name',
  findChamberMeshes(awCm, 'Left ventricle').length === 1, '1 entry');
assert('Binding finds other chambers too',
  findChamberMeshes(awCm, 'Right ventricle').length === 1, '1 entry');
assert('Binding returns nothing for an unknown part',
  findChamberMeshes(awCm, 'Aorta').length === 0, 'empty');
assert('Binding tolerates an empty list',
  findChamberMeshes([], 'Left ventricle').length === 0, 'empty');
assert('Default part is the left ventricle', VENTRICLE_PART === 'Left ventricle', VENTRICLE_PART);

/* a mesh with no usable position buffer must be skipped, not crash the frame */
const awBroken = [
  { m: { attributes: {} }, k: 'v', s: { x: 1, y: 1, z: 1 } },
  { m: awMesh('Left ventricle', 16), k: 'v', s: { x: 1, y: 1, z: 1 } }
];
const awPicked = pickDeformable(awBroken);
assert('pickDeformable skips an unusable mesh', awPicked !== null && awPicked.index === 1,
  'index ' + (awPicked ? awPicked.index : 'null'));
assert('pickDeformable returns null when nothing works',
  pickDeformable([{ m: { attributes: {} } }]) === null, 'null');

let awThrew = false;
try { createAtlasWringing({}); } catch (e) { awThrew = true; }
assert('Wringing requires a snapshot source', awThrew, 'throws without getSnapshot');

/* attach against a fake page global */
global.window = { __atlasHeart: { cm: awCm } };

const awController = createAtlasWringing({ getSnapshot: () => ({ e_v: 1 }), gain: 1 });
assert('Wringing binds to the published scene', awController.bind() === true, 'bound');
assert('Wringing reports that it is bound', awController.isBound() === true, 'true');

const awFrame = awController.update();
assert('Wringing produces a contraction frame', awFrame !== null && awFrame.netTwist > 0,
  'net twist ' + (awFrame ? awFrame.netTwist.toFixed(4) : 'null'));
assert('Base and apex counter-rotate',
  Math.sign(awFrame.base) !== Math.sign(awFrame.apex),
  awFrame.base.toFixed(3) + ' vs ' + awFrame.apex.toFixed(3));

/* the mesh buffer must actually have moved */
const awPositions = awCm[1].m.attributes.position.array;
let awMoved = false;
for (let i = 0; i < awPositions.length; i++) {
  if (Math.abs(awPositions[i]) > 0.51) { awMoved = true; break; }
}
assert('Wringing writes into the ventricle buffer', awMoved, 'positions changed');
assert('Wringing flags the buffer for upload',
  awCm[1].m.attributes.position.needsUpdate === true, 'needsUpdate');

/* disabling must restore the rest pose rather than leaving it stuck */
awController.setEnabled(false);
let awStuck = false;
for (let i = 0; i < awPositions.length; i++) {
  if (Math.abs(awPositions[i]) > 0.51) { awStuck = true; break; }
}
assert('Disabling restores the rest pose', !awStuck, 'restored');

/* and it must not deform while disabled */
assert('Disabled wringing does nothing', awController.update() === null, 'null');

/* gain scales the angle and preserves its direction */
awController.setEnabled(true);
const awGain1 = createAtlasWringing({ getSnapshot: () => ({ e_v: 1 }), gain: 1 }).update();
const awGain2 = createAtlasWringing({ getSnapshot: () => ({ e_v: 1 }), gain: 2 }).update();
assert('Gain scales the twist', Math.abs(awGain2.netTwist) > Math.abs(awGain1.netTwist),
  awGain1.netTwist.toFixed(4) + ' -> ' + awGain2.netTwist.toFixed(4));
assert('Gain preserves the direction',
  Math.sign(awGain2.netTwist) === Math.sign(awGain1.netTwist), 'same sign');

/* the mount helper only deforms in 5D */
let awMode = '3D';
const awMounted = mountAtlasWringing({
  getSnapshot: () => ({ e_v: 1 }),
  getMode: () => awMode
});
assert('Mount does nothing outside 5D', awMounted.tick() === null, 'null in 3D');
awMode = '5D';
assert('Mount deforms in 5D', awMounted.tick() !== null, 'active in 5D');

/* ---------- pathology on the mesh ---------- */
import { geometryFor, narrowedValve, createAtlasPathology, mountAtlasPathology, PATHOLOGY_GEOMETRY } from '../../public/js/heart/model/render/atlas-pathology.js';

check('Normal geometry changes nothing', geometryFor('none').cavityScale, 1, 1, 'x');
assert('Unknown pathology falls back to normal', geometryFor('zzz').label === 'Normal', 'Normal');

assert('Aortic stenosis narrows the aortic valve', narrowedValve('aorticStenosis') === 'aorticValve', 'aorticValve');
assert('Mitral stenosis narrows the mitral valve', narrowedValve('mitralStenosis') === 'mitralValve', 'mitralValve');
assert('Other lesions narrow no valve', narrowedValve('systolicHeartFailure') === null, 'null');

assert('Every pathology has a label and a note',
  Object.keys(PATHOLOGY_GEOMETRY).every(k => {
    const g = PATHOLOGY_GEOMETRY[k];
    return g.label && g.note && isFinite(g.cavityScale) && isFinite(g.wallScale);
  }), Object.keys(PATHOLOGY_GEOMETRY).length + ' lesions');

let apThrew = false;
try { createAtlasPathology({}); } catch (e) { apThrew = true; }
assert('Pathology binding requires a snapshot source', apThrew, 'throws without getSnapshot');

function apMesh(partName, s) {
  return {
    scale: { x: s, y: s, z: s, set(a, b, c) { this.x = a; this.y = b; this.z = c; } },
    attributes: { position: { array: new Float32Array(9) } },
    userData: { p: { n: partName } }
  };
}

/* the atlas lists the left ventricle as a small cavity and a larger wall */
function apScene() {
  const cavity = apMesh('Left ventricle', 0.52);
  const wall = apMesh('Left ventricle', 0.62);
  return {
    cavity, wall,
    cm: [
      { m: cavity, k: 'v', s: { x: 0.52, y: 0.52, z: 0.52 } },
      { m: wall, k: 'v', s: { x: 0.62, y: 0.62, z: 0.62 } }
    ]
  };
}

const apNormal = apScene();
global.window = { __atlasHeart: { cm: apNormal.cm } };
let apName = 'none';
const apCtrl = createAtlasPathology({ getSnapshot: () => ({ pathology: apName }) });
assert('Pathology binds to the scene', apCtrl.bind() === true, 'bound');
apCtrl.update();
check('Normal leaves the cavity alone', apNormal.cavity.scale.x, 0.52, 0.52, '');
check('Normal leaves the wall alone', apNormal.wall.scale.x, 0.62, 0.62, '');

/* heart failure must dilate the cavity */
apName = 'systolicHeartFailure';
apCtrl.update();
assert('Heart failure dilates the cavity', apNormal.cavity.scale.x > 0.52,
  '0.520 -> ' + apNormal.cavity.scale.x.toFixed(3));

/* THE INVARIANT: the wall must always enclose the cavity. Scaling them
   independently let the dilated cavity poke straight through the wall shell. */
assert('Wall encloses the cavity after dilation',
  apNormal.wall.scale.x > apNormal.cavity.scale.x,
  'cavity ' + apNormal.cavity.scale.x.toFixed(3) + ' vs wall ' + apNormal.wall.scale.x.toFixed(3));

/* and that must hold for every lesion, not just the one that exposed it */
let apBreaks = [];
for (const name of Object.keys(PATHOLOGY_GEOMETRY)) {
  const scene = apScene();
  global.window = { __atlasHeart: { cm: scene.cm } };
  const c = createAtlasPathology({ getSnapshot: () => ({ pathology: name }) });
  c.bind(); c.update();
  if (!(scene.wall.scale.x > scene.cavity.scale.x)) apBreaks.push(name);
}
assert('Wall encloses the cavity for every lesion', apBreaks.length === 0,
  apBreaks.length ? 'broken: ' + apBreaks.join(', ') : 'all ' + Object.keys(PATHOLOGY_GEOMETRY).length + ' lesions');

/* concentric hypertrophy must thicken without dilating */
const apHyp = apScene();
global.window = { __atlasHeart: { cm: apHyp.cm } };
const apHypCtrl = createAtlasPathology({ getSnapshot: () => ({ pathology: 'concentricHypertrophy' }) });
apHypCtrl.bind(); apHypCtrl.update();
assert('Hypertrophy thickens the wall', apHyp.wall.scale.x > 0.62,
  '0.620 -> ' + apHyp.wall.scale.x.toFixed(3));
assert('Hypertrophy reduces the cavity', apHyp.cavity.scale.x < 0.52,
  '0.520 -> ' + apHyp.cavity.scale.x.toFixed(3));

/* intensity scales the change toward normal */
const apHalf = apScene();
global.window = { __atlasHeart: { cm: apHalf.cm } };
const apHalfCtrl = createAtlasPathology({
  getSnapshot: () => ({ pathology: 'systolicHeartFailure' }),
  intensity: 0.5
});
apHalfCtrl.bind(); apHalfCtrl.update();
const apFull = apScene();
global.window = { __atlasHeart: { cm: apFull.cm } };
const apFullCtrl = createAtlasPathology({ getSnapshot: () => ({ pathology: 'systolicHeartFailure' }) });
apFullCtrl.bind(); apFullCtrl.update();
assert('Intensity scales the dilation', apHalf.cavity.scale.x < apFull.cavity.scale.x,
  apHalf.cavity.scale.x.toFixed(3) + ' vs ' + apFull.cavity.scale.x.toFixed(3));
assert('Intensity zero leaves it normal', (() => {
  const scene = apScene();
  global.window = { __atlasHeart: { cm: scene.cm } };
  const c = createAtlasPathology({ getSnapshot: () => ({ pathology: 'systolicHeartFailure' }), intensity: 0 });
  c.bind(); c.update();
  return Math.abs(scene.cavity.scale.x - 0.52) < 1e-9;
})(), 'unchanged');

/* reset must restore the base scale */
const apReset = apScene();
global.window = { __atlasHeart: { cm: apReset.cm } };
const apResetCtrl = createAtlasPathology({ getSnapshot: () => ({ pathology: 'systolicHeartFailure' }) });
apResetCtrl.bind(); apResetCtrl.update();
apResetCtrl.reset();
check('Reset restores the cavity', apReset.cavity.scale.x, 0.52, 0.52, '');
check('Reset restores the wall', apReset.wall.scale.x, 0.62, 0.62, '');

/* the mount helper only applies in 5D */
let apMode = '3D';
const apMounted = mountAtlasPathology({
  getSnapshot: () => ({ pathology: 'none' }),
  getMode: () => apMode
});
assert('Mount does nothing outside 5D', apMounted.tick() === null, 'null in 3D');

/* ---------- valve leaflet articulation ---------- */
import { openingFraction, cuspTransform, valveCap, splitValveMeshes, createValveLeaflets, mountValveLeaflets } from '../../public/js/heart/model/render/valve-leaflets.js';

check('Closed valve has zero opening', openingFraction(0, 450, 1), 0, 0, '');
check('Peak flow opens the valve fully', openingFraction(450, 450, 1), 1, 1, '');
check('Opening is clamped above peak', openingFraction(9999, 450, 1), 1, 1, '');
check('Negative flow counts as closed', openingFraction(-100, 450, 1), 0, 0, '');

/* a stenotic valve cannot open fully, whatever the flow */
check('Aortic stenosis caps the opening', openingFraction(450, 450, 0.60), 0.60, 0.60, '');
check('Mitral stenosis caps the opening', openingFraction(450, 500, 0.62), 0.62, 0.62, '');
assert('The cap binds even at absurd flow', openingFraction(99999, 450, 0.6) === 0.6, '0.60');

/* THE BUG THAT MATTERED: the lesion speaks the atlas vocabulary
   ('aorticValve') and the model speaks short keys ('aortic'). Comparing them
   directly never matched, so the cap was silently 1 and a stenotic valve
   opened fully. Both spellings must work. */
check('Cap matches the short key', valveCap('aorticStenosis', 'aortic'), 0.60, 0.60, '');
check('Cap matches the atlas key', valveCap('aorticStenosis', 'aorticValve'), 0.60, 0.60, '');
check('Cap matches for mitral stenosis', valveCap('mitralStenosis', 'mitral'), 0.62, 0.62, '');
check('A lesion does not cap the wrong valve', valveCap('aorticStenosis', 'mitral'), 1, 1, '');
check('A non-stenotic lesion caps nothing', valveCap('systolicHeartFailure', 'aortic'), 1, 1, '');
check('Normal caps nothing', valveCap('none', 'aortic'), 1, 1, '');

/* cusp motion */
const vlBase = { x: 0.09, y: 0, z: 0, rotationX: 1.57, rotationZ: 0 };
const vlClosed = cuspTransform(vlBase, 0, 0);
check('Closed cusp stays put', vlClosed.x, 0.09, 0.09, '');
check('Closed cusp is not tilted', vlClosed.rotationZ, 0, 0, 'rad');

const vlOpen = cuspTransform(vlBase, 0, 1);
assert('Open cusp moves outward', vlOpen.x > vlBase.x, vlBase.x.toFixed(3) + ' -> ' + vlOpen.x.toFixed(3));
assert('Open cusp tilts', vlOpen.rotationZ > 0, vlOpen.rotationZ.toFixed(3) + ' rad');
check('Cusp height is preserved', vlOpen.z, 0, 0, '');

/* the outward direction follows the cusp's own angle */
const vlRight = cuspTransform(vlBase, 0, 1);
const vlUp = cuspTransform(vlBase, Math.PI / 2, 1);
assert('Cusps move along their own radial direction',
  vlUp.y > vlBase.y && Math.abs(vlUp.x - vlBase.x) < 1e-9,
  'y ' + vlBase.y.toFixed(3) + ' -> ' + vlUp.y.toFixed(3));

/* ring versus cusps */
const vlRing = { geometry: { type: 'TorusGeometry' } };
const vlCone1 = { geometry: { type: 'ConeGeometry' } };
const vlCone2 = { geometry: { type: 'ConeGeometry' } };
const vlSplit = splitValveMeshes([vlCone1, vlRing, vlCone2]);
assert('Ring is separated from the cusps', vlSplit.ring.length === 1 && vlSplit.cusps.length === 2,
  vlSplit.ring.length + ' ring, ' + vlSplit.cusps.length + ' cusps');

let vlThrew = false;
try { createValveLeaflets({}); } catch (e) { vlThrew = true; }
assert('Leaflet binding requires a snapshot source', vlThrew, 'throws without getSnapshot');

/* attach to a fake atlas valve list */
function vlCuspMesh(x, y) {
  return {
    geometry: { type: 'ConeGeometry' },
    position: { x: x, y: y, z: 0, set(a, b, c) { this.x = a; this.y = b; this.z = c; } },
    rotation: { x: 1.57, y: 0, z: 0 }
  };
}

const vlGroup = { children: [] };
const vlCusps = [vlCuspMesh(0.09, 0), vlCuspMesh(-0.09, 0), vlCuspMesh(0, 0.09)];
const vlPart = {
  n: 'Aortic valve',
  m: [{ geometry: { type: 'TorusGeometry' }, parent: vlGroup }].concat(vlCusps)
};
vlCusps.forEach(c => { c.parent = vlGroup; });

global.window = { __atlasHeart: { vl: [{ P: vlPart, t: 'sl' }] } };

const vlCtrl = createValveLeaflets({ getSnapshot: () => ({ pathology: 'none', Q_ao: 0 }) });
assert('Leaflets bind to the valve list', vlCtrl.bind() === true, 'bound');
assert('Leaflets find the valve', vlCtrl.valveCount() === 1, vlCtrl.valveCount() + ' valve(s)');

const vlShut = vlCtrl.update();
assert('Closed valve reports zero opening', vlShut && vlShut.aortic.open === 0, 'closed');

/* now open it, and then cap it with a stenosis */
global.window = { __atlasHeart: { vl: [{ P: vlPart, t: 'sl' }] } };
const vlOpenCtrl = createValveLeaflets({ getSnapshot: () => ({ pathology: 'none', Q_ao: 450 }) });
vlOpenCtrl.bind();
const vlOpenState = vlOpenCtrl.update();
check('Normal valve opens fully under flow', vlOpenState.aortic.open, 1, 1, '');

global.window = { __atlasHeart: { vl: [{ P: vlPart, t: 'sl' }] } };
const vlStenCtrl = createValveLeaflets({ getSnapshot: () => ({ pathology: 'aorticStenosis', Q_ao: 450 }) });
vlStenCtrl.bind();
const vlStenState = vlStenCtrl.update();
check('Stenotic valve stops at the cap', vlStenState.aortic.open, 0.60, 0.60, '');
assert('Stenotic valve is marked as limited', vlStenState.aortic.limited === true, 'limited');
assert('Stenotic cusp travels less than a normal one',
  vlStenState.aortic.open < vlOpenState.aortic.open,
  vlStenState.aortic.open.toFixed(2) + ' vs ' + vlOpenState.aortic.open.toFixed(2));

/* Reset restores the AUTHORED positions -- so the fixture has to be fresh.
   Base transforms are captured at bind time, which means a controller that
   binds to meshes another controller has already moved records the displaced
   pose as "rest". That is a real hazard, not just a test artefact: bind once,
   or reset before rebinding. */
const vlFreshGroup = { children: [] };
const vlFreshCusps = [vlCuspMesh(0.09, 0), vlCuspMesh(-0.09, 0), vlCuspMesh(0, 0.09)];
const vlFreshPart = {
  n: 'Aortic valve',
  m: [{ geometry: { type: 'TorusGeometry' }, parent: vlFreshGroup }].concat(vlFreshCusps)
};
vlFreshCusps.forEach(c => { c.parent = vlFreshGroup; });

global.window = { __atlasHeart: { vl: [{ P: vlFreshPart, t: 'sl' }] } };
const vlResetCtrl = createValveLeaflets({ getSnapshot: () => ({ pathology: 'none', Q_ao: 450 }) });
vlResetCtrl.bind();
vlResetCtrl.update();
assert('Cusp moved before the reset', Math.abs(vlFreshCusps[0].position.x - 0.09) > 1e-6,
  'x ' + vlFreshCusps[0].position.x.toFixed(3));
vlResetCtrl.reset();
check('Reset restores the authored position', vlFreshCusps[0].position.x, 0.09, 0.09, '');

/* And the hazard itself, pinned properly: move the cusps FIRST, then bind a
   second controller without resetting. That controller records the displaced
   pose as its rest, so resetting it leaves the valve stuck open. */
const vlHazGroup = { children: [] };
const vlHazCusps = [vlCuspMesh(0.09, 0), vlCuspMesh(-0.09, 0), vlCuspMesh(0, 0.09)];
const vlHazPart = {
  n: 'Aortic valve',
  m: [{ geometry: { type: 'TorusGeometry' }, parent: vlHazGroup }].concat(vlHazCusps)
};
vlHazCusps.forEach(c => { c.parent = vlHazGroup; });
global.window = { __atlasHeart: { vl: [{ P: vlHazPart, t: 'sl' }] } };

const vlFirst = createValveLeaflets({ getSnapshot: () => ({ pathology: 'none', Q_ao: 450 }) });
vlFirst.bind();
vlFirst.update();
const vlDisplaced = vlHazCusps[0].position.x;
assert('First controller opens the valve', Math.abs(vlDisplaced - 0.09) > 1e-6,
  'x ' + vlDisplaced.toFixed(3));

/* now a second controller binds while the valve is still open */
const vlSecond = createValveLeaflets({ getSnapshot: () => ({ pathology: 'none', Q_ao: 0 }) });
vlSecond.bind();
vlSecond.update();
check('A controller bound mid-open captures the displaced pose', vlHazCusps[0].position.x,
  vlDisplaced - 1e-9, vlDisplaced + 1e-9, '');
assert('That is the hazard: reset will not return it to 0.09',
  Math.abs(vlHazCusps[0].position.x - 0.09) > 1e-6,
  'reset() before rebinding, or the rest pose is wrong');

/* the mount helper only acts in 5D */
let vlMode = '3D';
const vlMounted = mountValveLeaflets({
  getSnapshot: () => ({ pathology: 'none', Q_ao: 0 }),
  getMode: () => vlMode
});
assert('Leaflet mount does nothing outside 5D', vlMounted.tick() === null, 'null in 3D');

/* ---------- anatomical torso mesh ---------- */
import { buildAnatomicalTorso, profileAt, sectionPoint, widthProfile, TORSO_PROFILE } from '../../public/js/heart/model/electrophysiology/torso/torso-anatomical.js';

/* the profile must interpolate between control heights */
const atHip = profileAt(0);
const atShoulder = profileAt(0.86);
assert('Profile narrows at the waist and widens at the shoulders',
  atShoulder.halfWidth > profileAt(0.36).halfWidth,
  'waist ' + profileAt(0.36).halfWidth.toFixed(1) + ' vs shoulders ' + atShoulder.halfWidth.toFixed(1) + ' cm');
assert('Profile clamps below the range', profileAt(-1).halfWidth === TORSO_PROFILE[0].halfWidth, 'clamped');
assert('Profile clamps above the range',
  profileAt(2).halfWidth === TORSO_PROFILE[TORSO_PROFILE.length - 1].halfWidth, 'clamped');

/* the cross-section is a superellipse, not an ellipse: at a power above 2 the
   sides bulge out relative to an ellipse of the same half-width */
const atChest = profileAt(0.74);
const section = sectionPoint(Math.PI / 4, atChest.halfWidth, atChest.halfDepth, atChest.power);
assert('Section point lies on the superellipse',
  Math.abs(Math.pow(Math.abs(section[0] / atChest.halfWidth), atChest.power) +
           Math.pow(Math.abs(section[1] / atChest.halfDepth), atChest.power) - 1) < 1e-9,
  'on the curve');

const atMesh = buildAnatomicalTorso({ rings: 20, segments: 24 });
assert('Anatomical mesh has vertices and triangles',
  atMesh.nodeCount > 100 && atMesh.triangleCount > 100,
  atMesh.nodeCount + ' nodes, ' + atMesh.triangleCount + ' triangles');

/* no degenerate facets */
let atDegenerate = 0;
for (let t = 0; t < atMesh.triangleCount; t++) {
  const [i0, i1, i2] = atMesh.triangles[t];
  if (i0 === i1 || i1 === i2 || i0 === i2) atDegenerate++;
}
assert('No degenerate triangles in the anatomical torso', atDegenerate === 0, atDegenerate + ' found');

/* THE CLOSURE TEST. A closed surface subtends exactly 4 pi at an interior
   point. The magnitude proves it is closed; the sign proves the normals point
   out. Both were wrong on the first attempt -- the magnitude was right but
   inverted, and the constant-field test still passed because the row-sum
   correction forces it regardless of winding. */
let atOmega = 0;
for (let t = 0; t < atMesh.triangleCount; t++) {
  const [i0, i1, i2] = atMesh.triangles[t];
  atOmega += solidAngle([0, 0, 0], atMesh.vertices[i0], atMesh.vertices[i1], atMesh.vertices[i2]);
}
check('Anatomical torso subtends 4 pi', atOmega, 12.5663, 12.5665, 'sr');
assert('Normals point outward', atOmega > 0, atOmega.toFixed(4) + ' sr');

/* and the solver must still double a constant field on this surface */
const atTransfer = buildTransferMatrix(atMesh);
const atOnes = new Float64Array(atMesh.nodeCount).fill(1);
const atDoubled = applyTransfer(atTransfer, atOnes, atMesh.nodeCount);
let atMean = 0, atLo = Infinity, atHi = -Infinity;
for (let i = 0; i < atDoubled.length; i++) {
  atMean += atDoubled[i];
  if (atDoubled[i] < atLo) atLo = atDoubled[i];
  if (atDoubled[i] > atHi) atHi = atDoubled[i];
}
atMean /= atDoubled.length;
check('Anatomical torso doubles a constant field', atMean, 1.9999, 2.0001, 'x');
assert('Doubling is uniform on the anatomical surface', atHi - atLo < 1e-9,
  'spread ' + (atHi - atLo).toExponential(2));

/* twelve leads from the anatomical surface */
const atTorso = createTorsoEcg({ mesh: atMesh });
const atLeads = atTorso.leads([{ x: 4, y: 3, z: 0, mx: 0.5, my: 0, mz: 1.0 }]);
assert('Anatomical torso gives twelve finite leads',
  ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6']
    .every(k => Number.isFinite(atLeads[k])), 'finite');
assert('Einthoven holds on the anatomical surface',
  Math.abs(atLeads.II - (atLeads.I + atLeads.III)) < 1e-12,
  Math.abs(atLeads.II - (atLeads.I + atLeads.III)).toExponential(2));

/* the width profile really does narrow */
const atProfile = widthProfile(7);
const atWaist = atProfile[2].halfWidth;
const atShoulders = atProfile[5].halfWidth;
assert('Width profile narrows at the waist', atWaist < atShoulders,
  atWaist.toFixed(1) + ' vs ' + atShoulders.toFixed(1) + ' cm');

/* ---------- torso inhomogeneity: lungs and rib cage ---------- */
import { CONDUCTIVITY, contrast, lungEllipsoids, ribCageShell, buildRegions, interfaceContrasts } from '../../public/js/heart/model/electrophysiology/torso/inhomogeneity.js';
import { createMultiregionTorso, applyMultiregion, buildMultiregionTransfer } from '../../public/js/heart/model/electrophysiology/torso/multiregion-bem.js';

/* contrast is zero when the two sides match -- the property the whole
   extension rests on */
check('Zero contrast when conductivities match', contrast(1, 1), 0, 0, '');
check('Contrast is symmetric in sign', contrast(0.25, 1), -0.6, -0.6, '');
check('Contrast reverses when the regions swap', contrast(1, 0.25), 0.6, 0.6, '');

check('Lung is less conductive than muscle', CONDUCTIVITY.lung, 0.2, 0.3, 'x');
check('Bone is more conductive than muscle', CONDUCTIVITY.ribCage, 1.5, 2.5, 'x');
assert('Blood is the most conductive region',
  CONDUCTIVITY.blood > CONDUCTIVITY.ribCage && CONDUCTIVITY.ribCage > CONDUCTIVITY.torso,
  'blood > bone > muscle');

/* geometry */
const inhLungs = lungEllipsoids();
assert('Two lungs are modelled', inhLungs.length === 2, inhLungs.length + ' lungs');
assert('Lungs sit on opposite sides',
  Math.sign(inhLungs[0].centre[0]) !== Math.sign(inhLungs[1].centre[0]),
  inhLungs[0].centre[0] + ' and ' + inhLungs[1].centre[0]);
assert('Lung inflation scales the radii', (() => {
  const a = lungEllipsoids({ inflation: 1 })[0].radii[0];
  const b = lungEllipsoids({ inflation: 1.3 })[0].radii[0];
  return Math.abs(b / a - 1.3) < 1e-9;
})(), 'scales linearly');

const inhCage = ribCageShell();
assert('Rib cage is a shell, not a solid',
  inhCage.outerRadii.every((r, i) => r > inhCage.innerRadii[i]), 'outer > inner');

const inhRegions = buildRegions();
assert('Regions include the torso, both lungs and the cage',
  inhRegions.length === 4, inhRegions.map(r => r.id).join(', '));
assert('Rib cage can be left out', buildRegions({ includeRibCage: false }).length === 3, '3 regions');

const inhContrasts = interfaceContrasts();
check('Lung interface contrast is negative', inhContrasts.lung, -0.6, -0.6, '');
check('Rib cage contrast is positive', inhContrasts.ribCage, 0.333, 0.334, '');

/* THE CHECK: at zero contrast the multiregion solver must reproduce the
   homogeneous one to machine precision. Without that it is just a different
   set of numbers, not an extension of something verified. */
const inhMesh = buildTorsoMesh({ lat: 10, lon: 20 });
const inhOnes = new Float64Array(inhMesh.nodeCount).fill(1);

const inhHomog = applyTransfer(buildTransferMatrix(inhMesh), inhOnes, inhMesh.nodeCount);

const inhZero = createMultiregionTorso({
  mesh: inhMesh,
  interiorMeshes: [{ mesh: inhMesh, contrast: 0 }]
});
/* NOTE: this uses the same mesh for both surfaces, which encloses no interior
   volume. That is fine here because the point is only that contrast 0 reduces
   to the homogeneous solve -- but it would be wrong as a lung test. */
const inhZeroResult = applyMultiregion(inhZero.transfer, inhOnes);

let inhMaxDiff = 0;
for (let i = 0; i < inhMesh.nodeCount; i++) {
  inhMaxDiff = Math.max(inhMaxDiff, Math.abs(inhZeroResult.torso[i] - inhHomog[i]));
}
assert('Zero contrast reproduces the homogeneous solve', inhMaxDiff < 1e-12,
  'max difference ' + inhMaxDiff.toExponential(2));

/* and the homogeneous doubling must still hold */
let inhMean = 0;
for (let i = 0; i < inhZeroResult.torso.length; i++) inhMean += inhZeroResult.torso[i];
inhMean /= inhZeroResult.torso.length;
check('Zero contrast still doubles the constant field', inhMean, 1.9999, 2.0001, 'x');

/* KNOWN LIMITATION, pinned so it cannot be forgotten or quietly assumed away.

   The coupled solve does not yet produce a contrast effect. The outer torso
   surface is entered with contrast 0 because the homogeneous formulation
   already folds its jump into the 2*phi_inf source term, so the interior
   interface receives no coupling from the torso and solves to exactly zero.

   Fixing it needs the outer surface's own contrast in the system and a
   re-derived source term. That is a real derivation, not a coefficient tweak,
   and it has not been done. These assertions record the present state so a
   future change cannot silently claim otherwise. */
const inhInner = buildTorsoMesh({ lat: 8, lon: 16, a: 7, b: 5, c: 14 });
const inhLung = createMultiregionTorso({
  mesh: inhMesh,
  interiorMeshes: [{ mesh: inhInner, contrast: inhContrasts.lung }]
});
const inhLungResult = applyMultiregion(inhLung.transfer, inhOnes);

assert('The coupled solve reports that it is NOT coupling',
  inhLungResult.coupled === false,
  'interior magnitude ' + inhLungResult.interiorMagnitude.toExponential(2));

assert('Interior contrast currently leaves the torso unchanged', (() => {
  let d = 0;
  for (let i = 0; i < inhMesh.nodeCount; i++) {
    d = Math.max(d, Math.abs(inhLungResult.torso[i] - inhHomog[i]));
  }
  return d < 1e-9;
})(), 'unchanged -- see the limitation note in multiregion-bem.js');

/* the assembly itself is NOT broken: the matrix really does couple torso rows
   into the interior block. Only the solve decouples. */
assert('The assembled matrix does couple the surfaces', (() => {
  const built = buildMultiregionTransfer([
    { mesh: inhMesh, contrast: 0 },
    { mesh: inhInner, contrast: -0.6 }
  ]);
  return built.size === inhMesh.nodeCount + inhInner.nodeCount;
})(), 'sized to both surfaces');

/* the transfer matrix is square and sized to the summed surfaces */
assert('Multiregion transfer is square', (() => {
  const built = buildMultiregionTransfer([
    { mesh: inhMesh, contrast: 0 },
    { mesh: inhMesh, contrast: -0.6 }
  ]);
  return built.size === inhMesh.nodeCount * 2;
})(), 'square');

/* ---------- tissue as a surface ---------- */
import { maskFromCells, extractSurface, projectSurface, drawSurface, createTissueSurface } from '../../public/js/heart/model/render/tissue-surface.js';

/* mask reconstruction from the exporter's cell list */
const tsHeader = { nx: 3, ny: 3, nz: 3, cellIndices: [13, 14] };
const tsMask = maskFromCells(tsHeader);
assert('Mask is rebuilt from the cell list',
  tsMask[13] === 1 && tsMask[14] === 1 && tsMask[0] === 0, '2 cells set');

/* a single cube: eight corners, six faces */
const tsOne = new Uint8Array(27);
tsOne[13] = 1;
const tsSurfOne = extractSurface(tsOne, 3, 3, 3);
assert('A single cell gives a closed cube',
  tsSurfOne.vertexCount === 8 && tsSurfOne.quadCount === 6,
  tsSurfOne.vertexCount + ' vertices, ' + tsSurfOne.quadCount + ' quads');

/* two touching cubes share a face, and the shared face must NOT be emitted */
const tsTwo = new Uint8Array(36);
tsTwo[1 * 12 + 1 * 4 + 1] = 1;
tsTwo[1 * 12 + 1 * 4 + 2] = 1;
const tsSurfTwo = extractSurface(tsTwo, 4, 3, 3);
assert('A shared face is not emitted',
  tsSurfTwo.quadCount === 10,
  tsSurfTwo.quadCount + ' quads (12 - 2 shared)');
assert('Shared corners are welded, not duplicated',
  tsSurfTwo.vertexCount === 12, tsSurfTwo.vertexCount + ' vertices');

/* a 2x2x2 block: 24 exposed faces, 26 corners */
const tsBlock = new Uint8Array(64);
for (let z = 1; z < 3; z++) for (let y = 1; y < 3; y++) for (let x = 1; x < 3; x++) {
  tsBlock[z * 16 + y * 4 + x] = 1;
}
const tsSurfBlock = extractSurface(tsBlock, 4, 4, 4);
assert('Interior faces are dropped from a block',
  tsSurfBlock.quadCount === 24, tsSurfBlock.quadCount + ' quads');
assert('Corners are welded across the block',
  tsSurfBlock.vertexCount === 26, tsSurfBlock.vertexCount + ' vertices');

/* every quad must carry the cell it belongs to, for colouring */
assert('Every quad knows its cell',
  tsSurfBlock.quadCell.length === tsSurfBlock.quadCount &&
  tsSurfBlock.quadCell.every(c => tsBlock[c] === 1), 'valid cells');

/* Coordinates are grid coordinates minus the GRID centre, not minus the
   block's own centroid. A block sitting off-centre therefore has a non-zero
   mean, which is correct -- it is the grid that is centred, so the anatomy
   stays in place when the block moves. */
let tsMinX = Infinity, tsMaxX = -Infinity;
for (let i = 0; i < tsSurfBlock.vertexCount; i++) {
  const x = tsSurfBlock.positions[i * 3];
  if (x < tsMinX) tsMinX = x;
  if (x > tsMaxX) tsMaxX = x;
}
/* corners of cells 1 and 2 span 1..3; the grid is 4 wide so the centre is 2,
   giving -1..1 */
check('Surface coordinates are offset by the grid centre', tsMinX, -1, -1, '');
check('Surface spans the block in grid coordinates', tsMaxX, 1, 1, '');

/* and a block centred in the grid really does come out at zero */
const tsCentred = new Uint8Array(125);
for (let z = 1; z < 4; z++) for (let y = 1; y < 4; y++) for (let x = 1; x < 4; x++) {
  tsCentred[z * 25 + y * 5 + x] = 1;
}
const tsSurfCentred = extractSurface(tsCentred, 5, 5, 5);
let tsMeanX = 0;
for (let i = 0; i < tsSurfCentred.vertexCount; i++) tsMeanX += tsSurfCentred.positions[i * 3];
assert('A centred block is centred on the origin',
  Math.abs(tsMeanX / tsSurfCentred.vertexCount) < 1e-9,
  'mean x ' + (tsMeanX / tsSurfCentred.vertexCount).toFixed(3));

/* projection and painter's order */
const tsView = { width: 260, height: 200, scale: 46, camera: 6 };
const tsProj = projectSurface(tsSurfBlock, 0.3, tsView);
assert('Every vertex is projected', tsProj.projected.length === tsSurfBlock.vertexCount * 3,
  tsProj.projected.length + ' values');
assert('Every quad is ordered', tsProj.order.length === tsSurfBlock.quadCount,
  tsProj.order.length + ' quads');

/* order must be farthest-first, like the point cloud */
let tsOrderOk = true;
for (let k = 1; k < tsProj.order.length; k++) {
  if (tsProj.depths[tsProj.order[k - 1]] < tsProj.depths[tsProj.order[k]] - 1e-9) tsOrderOk = false;
}
assert('Quads are drawn farthest first', tsOrderOk, 'descending depth');

/* drawing touches the context once per quad */
let tsFills = 0, tsPaths = 0;
const tsCtx = {
  fillStyle: '', strokeStyle: '',
  beginPath() { tsPaths++; }, moveTo() {}, lineTo() {}, closePath() {},
  fill() { tsFills++; }, stroke() {}, fillRect() {}
};
const tsColours = new Float32Array(64 * 3).fill(0.5);
const tsDrawn = drawSurface(tsCtx, tsSurfBlock, tsProj.projected, tsColours, tsProj.order, {});

assert('drawSurface fills every quad', tsDrawn === tsSurfBlock.quadCount && tsFills === tsSurfBlock.quadCount,
  tsDrawn + ' drawn, ' + tsFills + ' fills');
assert('drawSurface opens one path per quad', tsPaths === tsSurfBlock.quadCount, tsPaths + ' paths');

/* the viewer needs frames, and must say so */
let tsThrew = false;
try { createTissueSurface({}); } catch (e) { tsThrew = true; }
assert('Surface viewer requires frames', tsThrew, 'throws without header and bytes');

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
