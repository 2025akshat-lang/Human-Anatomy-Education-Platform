/* Headless validation for the eight cardiac / haemodynamic / endocrine engines.
   Run: node scripts/patch15/validate-cardio-endocrine-8.mjs */
import { createReentryRing } from '../../public/js/function/patch15/cardiac-reentry-engine.js';
import { createVF } from '../../public/js/function/patch15/vf-wave-engine.js';
import { createDefibrillation, defibrillationCurve } from '../../public/js/function/patch15/defibrillation-engine.js';
import { createBloodPressure } from '../../public/js/function/patch15/blood-pressure-engine.js';
import { createBaroreflex } from '../../public/js/function/patch15/baroreceptor-engine.js';
import { createRAAS } from '../../public/js/function/patch15/raas-engine.js';
import { createGlucoseInsulin, createUltradian } from '../../public/js/function/patch15/glucose-insulin-engine.js';
import { createCircadian } from '../../public/js/function/patch15/hormonal-circadian-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. cardiac re-entry ------------------------------------------------------ */
{
  const r = createReentryRing();
  for (let i = 3; i < 9; i++) r.v[i] = 2.0;      // unidirectional block
  r.stimulate(0, 3, 1.0);
  for (let k = 0; k < 100; k++) r.step();
  r.clearStimulus();
  const revs = r.countRevolutions(2000);
  check('Re-entry: premature stimulus establishes sustained circulation (>= 3 revolutions)', revs >= 3, `${revs} revolutions`);

  /* overdrive burst terminates */
  const stepsPer = Math.round(350 / 0.02);
  for (let b = 0; b < 10; b++) { r.stimulate(0, 3, 1.0); for (let k = 0; k < stepsPer; k++) r.step(); r.clearStimulus(); }
  const after = r.countRevolutions(2000);
  check('Re-entry: overdrive burst terminates the rotation', after === 0, `${after} revolutions after burst`);
}

/* 2. VF wave dynamics ------------------------------------------------------ */
{
  const vf = createVF({ Nx: 128, Ny: 128 });
  vf.s1s2({ gap: 60 });
  let maxPS = 0;
  for (let k = 0; k < 8000; k++) {
    vf.step();
    if (k % 200 === 0) { const s = vf.singularities().length; if (s > maxPS) maxPS = s; }
  }
  const df = vf.dominantFrequency();
  check('VF: breakup regime yields N_PS >= 2 simultaneous phase singularities', maxPS >= 2, `${maxPS} singularities`);
  check('VF: dominant frequency in 4–12 Hz', df >= 4 && df <= 12, df.toFixed(2) + ' Hz');
}

/* 3. defibrillation -------------------------------------------------------- */
{
  const curve = defibrillationCurve({ strengths: [0, 0.3, 0.6, 1.0], trials: 1 });
  const p0 = curve.curve[0].p, p1 = curve.curve[curve.curve.length - 1].p;
  let mono = true;
  for (let i = 1; i < curve.curve.length; i++) if (curve.curve[i].p < curve.curve[i - 1].p - 1e-9) mono = false;
  check('Defibrillation: zero-energy shock fails to terminate VF', p0 === 0, `P_success(0) = ${p0}`);
  check('Defibrillation: high-energy shock succeeds', p1 === 1, `P_success(max) = ${p1}`);
  check('Defibrillation: P_success(E) is monotonic (logistic fit)', mono && curve.E50 > 0,
    curve.curve.map((r) => `${r.strength}:${r.p}`).join(' ') + ` E50 ${curve.E50.toFixed(2)}`);
}

/* 4. blood pressure -------------------------------------------------------- */
{
  const bp = createBloodPressure();
  for (let k = 0; k < 20000; k++) bp.step();
  const s = bp.summary(3);
  check('Blood pressure: SBP 105–130 mmHg', s.SBP >= 105 && s.SBP <= 130, s.SBP.toFixed(1));
  check('Blood pressure: DBP 65–85 mmHg', s.DBP >= 65 && s.DBP <= 85, s.DBP.toFixed(1));
  check('Blood pressure: SBP > DBP', s.SBP > s.DBP, `${s.SBP.toFixed(1)} > ${s.DBP.toFixed(1)}`);
  check('Blood pressure: cardiac output 4–6.5 L/min', s.CO >= 4 && s.CO <= 6.5, s.CO.toFixed(2) + ' L/min');
}

/* 5. baroreceptor reflex --------------------------------------------------- */
{
  const b = createBaroreflex();
  for (let k = 0; k < 20000; k++) b.step();
  const map0 = b.meanMAP(5), hr0 = b.S.HR, r0 = b.S.R_tpr;
  b.bp.removeVolume(200);
  let nadir = Infinity;
  for (let k = 0; k < 40000; k++) { b.step(); if (b.bp.S.P_art < nadir) nadir = b.bp.S.P_art; }
  const map1 = b.meanMAP(5);
  check('Baroreceptor: acute pressure drop triggers reflex tachycardia', b.S.HR > hr0, `${hr0.toFixed(1)} -> ${b.S.HR.toFixed(1)} bpm`);
  check('Baroreceptor: vasoconstriction (R_tpr rises)', b.S.R_tpr > r0, `${r0.toFixed(2)} -> ${b.S.R_tpr.toFixed(2)}`);
  check('Baroreceptor: MAP is restored toward P_set', map1 > nadir && map1 > 0.9 * map0,
    `nadir ${nadir.toFixed(1)} -> ${map1.toFixed(1)} (baseline ${map0.toFixed(1)})`);
}

/* 6. RAAS ------------------------------------------------------------------ */
{
  const base = createRAAS();
  for (let k = 0; k < 24 * 200; k++) base.step({});
  const low = createRAAS();
  for (let k = 0; k < 24 * 200; k++) low.step({ RPP: 70 });
  check('RAAS: drop in renal perfusion pressure raises PRC', low.S.PRC > base.S.PRC, `${base.S.PRC.toFixed(2)} -> ${low.S.PRC.toFixed(2)}`);
  check('RAAS: drop in RPP raises AngII', low.S.AngII > base.S.AngII, `${base.S.AngII.toFixed(2)} -> ${low.S.AngII.toFixed(2)}`);
  check('RAAS: drop in RPP raises Aldosterone', low.S.Aldo > base.S.Aldo, `${base.S.Aldo.toFixed(2)} -> ${low.S.Aldo.toFixed(2)}`);

  const ace = createRAAS();
  for (let k = 0; k < 24 * 200; k++) ace.step({ aceScale: 0.2 });
  const ratioBase = base.S.AngII / base.S.AngI, ratioAce = ace.S.AngII / ace.S.AngI;
  check('RAAS: ACE inhibition lowers the AngII / AngI ratio', ratioAce < ratioBase, `${ratioBase.toFixed(3)} -> ${ratioAce.toFixed(3)}`);
}

/* 7. glucose–insulin ------------------------------------------------------- */
{
  const g = createGlucoseInsulin();
  for (let k = 0; k < 3000; k++) g.step();
  const Gb = g.S.G, Ib = g.S.I;
  g.addGlucose(30);
  let gmax = 0, imax = 0;
  for (let k = 0; k < 6000; k++) { g.step(); if (g.S.G > gmax) gmax = g.S.G; if (g.S.I > imax) imax = g.S.I; }
  check('Glucose–insulin: bolus raises G and I', gmax > Gb * 1.05 && imax > Ib, `G ${Gb.toFixed(1)} -> ${gmax.toFixed(1)}, I ${Ib.toFixed(1)} -> ${imax.toFixed(1)}`);
  check('Glucose–insulin: G returns toward baseline', Math.abs(g.S.G - Gb) < 5, `${g.S.G.toFixed(1)} vs ${Gb.toFixed(1)}`);

  const u = createUltradian();
  for (let k = 0; k < 120000; k++) u.step();
  const per = u.period();
  check('Glucose–insulin: ultradian oscillation period 80–160 min', per >= 80 && per <= 160, per.toFixed(1) + ' min');
}

/* 8. hormonal circadian ---------------------------------------------------- */
{
  const c = createCircadian();
  for (let k = 0; k < 96 * 100; k++) c.step();
  /* melatonin peak clock hour per day (days 2 and 3) */
  const dayPeak = new Map();
  for (let i = 0; i < c.hist.t.length; i++) {
    const t = c.hist.t[i], day = Math.floor(t / 24), h = t % 24;
    if (!dayPeak.has(day) || c.hist.Mel[i] > dayPeak.get(day).mel) dayPeak.set(day, { mel: c.hist.Mel[i], h });
  }
  const d2 = dayPeak.get(2), d3 = dayPeak.get(3);
  check('Circadian: 24 h entrainment (melatonin peak at the same clock hour each day)',
    d2 && d3 && Math.abs(d2.h - d3.h) < 1.0, `${d2 ? d2.h.toFixed(1) : '-'} h vs ${d3 ? d3.h.toFixed(1) : '-'} h`);

  const c2 = createCircadian();
  for (let k = 0; k < 48 * 100; k++) c2.step({ light: 5 });     // dark night
  const melDark = c2.S.Mel;
  for (let k = 0; k < 200; k++) c2.step({ light: 800 });        // bright light
  const melBright = c2.S.Mel;
  check('Circadian: bright night light suppresses melatonin', melBright < 0.2 * melDark, `${melDark.toFixed(1)} -> ${melBright.toFixed(1)}`);

  let morning = 0, midnight = 0;
  for (let i = 0; i < c.hist.t.length; i++) {
    if (c.hist.t[i] < 48) continue;                    /* skip the initial transient */
    const h = ((c.hist.t[i] % 24) + 24) % 24;
    if (h >= 5 && h < 12) morning = Math.max(morning, c.hist.Cort[i]);
    if (h < 4) midnight = Math.max(midnight, c.hist.Cort[i]);
  }
  check('Circadian: morning cortisol peak exceeds the midnight trough', morning > midnight, `morning ${morning.toFixed(2)} vs midnight ${midnight.toFixed(2)}`);
}

/* report ------------------------------------------------------------------- */
let failed = 0;
console.log('Validation — cardiac re-entry, VF, defibrillation, blood pressure, baroreflex, RAAS, glucose–insulin, circadian');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
