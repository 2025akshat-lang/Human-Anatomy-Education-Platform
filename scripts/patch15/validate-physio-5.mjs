/* Headless validation for the five neuroendocrine / calcium / excitable / respiratory engines.
   Run: node scripts/patch15/validate-physio-5.mjs */
import { createHPA } from '../../public/js/function/patch15/hpa-axis-engine.js';
import { createCardiacCa } from '../../public/js/function/patch15/cardiac-ca-oscillation-engine.js';
import { createCaWave } from '../../public/js/function/patch15/intracellular-ca-wave-engine.js';
import { createExcitableTissue } from '../../public/js/function/patch15/excitable-tissue-rd-engine.js';
import { createRespiratory } from '../../public/js/function/patch15/respiratory-rhythm-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. HPA axis ------------------------------------------------------------- */
{
  const h = createHPA({ constantDrive: 1.0 });
  for (let k = 0; k < 60000; k++) h.step();
  const period = h.pulsePeriod();
  let minO = Infinity;
  for (const v of h.hist.o) if (v < minO) minO = v;
  check('HPA: ultradian cortisol period in 45–120 min', period >= 45 && period <= 120, period.toFixed(1) + ' min');
  check('HPA: all concentrations strictly positive', minO > 0 && Number.isFinite(minO), minO.toExponential(2));
}

/* 2. Cardiac Ca oscillation ------------------------------------------------ */
{
  const c = createCardiacCa({ closedCell: true });
  const t0 = c.totalCa();
  let drift = 0;
  for (let k = 0; k < 20000; k++) { c.step(); drift = Math.max(drift, Math.abs(c.totalCa() - t0) / t0); }
  check('Cardiac Ca: closed-cell total Ca conserved (< 1e-6 drift)', drift < 1e-6, drift.toExponential(2));

  const c2 = createCardiacCa({ closedCell: true, B_trpn: 10, B_cmdn: 20, k_spark: 1e-5 });
  c2.S.c_jsr = 6000; c2.S.c_nsr = 12000; c2.S.c_i = 0.1; c2.S.c_ss = 0.1;
  const ci = [];
  for (let k = 0; k < 60000; k++) { c2.step(); if (k > 20000 && k % 10 === 0) ci.push(c2.S.c_i); }
  const mn = Math.min(...ci), mx = Math.max(...ci);
  let peaks = 0;
  for (let i = 1; i < ci.length - 1; i++) if (ci[i] > ci[i - 1] && ci[i] >= ci[i + 1] && ci[i] > mn + 0.5 * (mx - mn)) peaks++;
  check('Cardiac Ca: high SR load gives spontaneous c_i peaks', peaks >= 2, `${peaks} peaks, ${mn.toFixed(3)}..${mx.toFixed(3)}`);
}

/* 3. Intracellular Ca wave ------------------------------------------------ */
{
  const w = createCaWave({ Nx: 128, Ny: 32, k_leak: 2e-6 });
  /* a localised spark cluster at the left edge of the cell */
  for (let i = 0; i < 8; i++) for (let j = 14; j < 18; j++) w.ci[j * 128 + 4 + i] = 4.0;
  const sp = w.waveSpeed(16, 1.0, 400);
  check('Ca wave: propagating wave with speed in 40–200 um/s', sp.speed * 1000 >= 40 && sp.speed * 1000 <= 200,
    `${(sp.speed * 1000).toFixed(0)} um/s (n=${sp.n})`);
}

/* 4. Excitable tissue RD --------------------------------------------------- */
{
  const run = (kind, dt) => {
    const t = createExcitableTissue({ kind, Nx: 96, Ny: 96, dx: 0.5 });
    if (kind === 'oregonator') { t.u.fill(0.0115); t.v.fill(0.0115); }
    t.stimulateRect(0, 0, 3, 96, kind === 'aliev-panfilov' ? 1.0 : 0.6);
    for (let k = 0; k < Math.round(1 / dt); k++) t.step(dt);
    t.clearStimulus();
    let reach = -1, mx = 0;
    for (let k = 0; k < Math.round(60 / dt); k++) {
      t.step(dt);
      if (k % 50 === 0) for (let i = 0; i < t.u.length; i += 37) if (t.u[i] > mx) mx = t.u[i];
      if (reach < 0 && t.u[48 * 96 + 80] > 0.4) reach = k * dt;
    }
    return { reach, mx };
  };
  for (const [kind, dt] of [['barkley', 0.005], ['aliev-panfilov', 0.005], ['oregonator', 0.001]]) {
    const r = run(kind, dt);
    check(`RD: ${kind} propagates a stable wave`, r.reach > 0 && r.mx > 0.4, `arrival ${r.reach.toFixed(1)} ms, max u ${r.mx.toFixed(2)}`);
  }
  /* obstacle: paint D = 0 wall, wave must not cross it */
  const t = createExcitableTissue({ kind: 'barkley', Nx: 96, Ny: 96, dx: 0.5 });
  t.paintD(44, 0, 52, 96, 0);
  t.stimulateRect(0, 0, 3, 96, 0.6);
  for (let k = 0; k < 200; k++) t.step(0.005);
  t.clearStimulus();
  for (let k = 0; k < 8000; k++) t.step(0.005);
  let maxRight = 0;
  for (let j = 0; j < 96; j++) for (let i = 56; i < 96; i++) if (t.u[j * 96 + i] > maxRight) maxRight = t.u[j * 96 + i];
  check('RD: painted D = 0 obstacle blocks conduction', maxRight < 0.2, `max u beyond obstacle ${maxRight.toFixed(2)}`);
}

/* 5. Respiratory rhythm ---------------------------------------------------- */
{
  const r = createRespiratory();
  for (let k = 0; k < 40000; k++) r.step();
  const rate = r.respiratoryRate();
  check('Respiratory: baseline eupnea 10–22 breaths/min', rate >= 10 && rate <= 22, rate.toFixed(1) + ' breaths/min');

  /* phase ordering: pre-I fires first, then post-I, then aug-E */
  const h = r.hist;
  const onset = (arr) => arr.findIndex((v) => v > 0.5);
  const a = onset(h.preI), b = onset(h.postI), c = onset(h.augE);
  check('Respiratory: sequential pre-I -> post-I -> aug-E ordering', a >= 0 && a < b && b < c, `${a} < ${b} < ${c}`);

  const r2 = createRespiratory();
  r2.S.PaCO2 = 55;
  for (let k = 0; k < 40000; k++) r2.step();
  const mv1 = r.minuteVentilation(), mv2 = r2.minuteVentilation();
  check('Respiratory: elevated P_aCO2 raises minute ventilation', mv2 > mv1, `${mv1.toFixed(2)} -> ${mv2.toFixed(2)}`);
}

/* report ------------------------------------------------------------------- */
let failed = 0;
console.log('Validation — HPA axis, cardiac Ca oscillation, intracellular Ca wave, excitable tissue RD, respiratory rhythm');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
