/* Headless validation for the eight nonlinear neural and cardiac engines.
   Run: node scripts/patch15/validate-all-8-models.mjs */
import { createKuramoto, criticalCoupling } from '../../public/js/function/patch15/kuramoto-engine.js';
import { createWilsonCowan } from '../../public/js/function/patch15/wilson-cowan-engine.js';
import { createJansenRit, dominantFrequency } from '../../public/js/function/patch15/jansen-rit-engine.js';
import { createNeuralField } from '../../public/js/function/patch15/neural-field-engine.js';
import { createConnectome } from '../../public/js/function/patch15/connectome-engine.js';
import { createEEG, bandPowers, sampleEntropy } from '../../public/js/function/patch15/nonlinear-eeg-engine.js';
import { createCardiacTissue } from '../../public/js/function/patch15/cardiac-arrhythmia-engine.js';
import { createSpiral } from '../../public/js/function/patch15/cardiac-spiral-engine.js';

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

/* 1. Kuramoto ------------------------------------------------------------- */
{
  const gamma = 1.0, Kc = criticalCoupling('lorentzian', gamma);
  const low = createKuramoto({ N: 128, dist: 'lorentzian', spread: gamma, K: 0.2 * Kc, dt: 0.002, seed: 7 });
  for (let k = 0; k < 6000; k++) low.step();
  const Rlow = low.orderParameter().R;
  const high = createKuramoto({ N: 128, dist: 'lorentzian', spread: gamma, K: 3.0 * Kc, dt: 0.002, seed: 7 });
  for (let k = 0; k < 6000; k++) high.step();
  const Rhigh = high.orderParameter().R;
  check('Kuramoto: R(K = 0.2 Kc) < 0.35', Rlow < 0.35, Rlow.toFixed(3));
  check('Kuramoto: R(K = 3.0 Kc) > 0.75', Rhigh > 0.75, Rhigh.toFixed(3));
}

/* 2. Wilson–Cowan --------------------------------------------------------- */
{
  const wc = createWilsonCowan({ dt: 0.1 });
  let minE = 1, maxE = 0, minI = 1, maxI = 0, nan = 0;
  for (let k = 0; k < 12000; k++) {
    const r = wc.step(1.5);
    if (!Number.isFinite(r.E) || !Number.isFinite(r.I)) nan++;
    if (k > 4000) { minE = Math.min(minE, r.E); maxE = Math.max(maxE, r.E); minI = Math.min(minI, r.I); maxI = Math.max(maxI, r.I); }
  }
  check('Wilson–Cowan: E, I stay inside [0, 1]', nan === 0 && minE >= 0 && maxE <= 1 && minI >= 0 && maxI <= 1, `E ${minE.toFixed(3)}..${maxE.toFixed(3)}`);
  check('Wilson–Cowan: canonical drive gives a limit cycle', (maxE - minE) > 0.01, `E amplitude ${(maxE - minE).toFixed(3)}`);
}

/* 3. Jansen–Rit ----------------------------------------------------------- */
{
  const jr = createJansenRit({ dt: 0.001 });
  for (let k = 0; k < 2000; k++) jr.step();
  const sig = [];
  for (let k = 0; k < 4000; k++) { jr.step(); sig.push(jr.vPyr()); }
  const f = dominantFrequency(sig, 1000);
  check('Jansen–Rit: dominant peak of y1 - y2 in the alpha band (8–13 Hz)', f >= 8 && f <= 13, `${f.toFixed(2)} Hz`);
}

/* 4. Neural field --------------------------------------------------------- */
{
  const nf = createNeuralField({ Nx: 256, Ny: 1, L: 20, beta: 4, theta: 0, A_ex: 1.0, sigma_ex: 2.0, A_in: 0.5, sigma_in: 5.0, dt: 0.05 });
  nf.cue(128, 0, 1.0, 6);
  for (let k = 0; k < 100; k++) nf.step();
  nf.clearCue();
  for (let k = 0; k < 3000; k++) nf.step();
  const b = nf.bumpPeak();
  let mean = 0; for (let i = 0; i < nf.u.length; i++) mean += nf.u[i]; mean /= nf.u.length;
  check('Neural field: localised bump persists after the cue is removed', b.peak > 1 && b.peak > mean + 1, `peak ${b.peak.toFixed(2)} at x=${b.index}`);
}

/* 5. Connectome ----------------------------------------------------------- */
{
  const cn = createConnectome({ dt: 0.01, TR: 0.72 });
  let nan = 0;
  for (let k = 0; k < 30000; k++) { cn.step(); if (!Number.isFinite(cn.S[0])) nan++; }
  let sMin = 1e9, sMax = -1e9;
  for (let i = 0; i < cn.R; i++) { sMin = Math.min(sMin, cn.S[i]); sMax = Math.max(sMax, cn.S[i]); }
  const FC = cn.fcMatrix();
  let diagOk = true, offOk = true;
  for (let i = 0; i < cn.R; i++) for (let j = 0; j < cn.R; j++) {
    const v = FC[i * cn.R + j];
    if (i === j) { if (Math.abs(v - 1) > 1e-6) diagOk = false; }
    else if (!(v >= -1 && v <= 1)) offOk = false;
  }
  check('Connectome: firing bounded, zero NaN', nan === 0 && sMin >= 0 && sMax <= 1, `S ${sMin.toFixed(2)}..${sMax.toFixed(2)}`);
  check('Connectome: FC diagonal is 1.0', diagOk, 'ok');
  check('Connectome: FC off-diagonals inside [-1, 1]', offOk, 'ok');
}

/* 6. Nonlinear EEG -------------------------------------------------------- */
{
  const eeg = createEEG({ fs: 250 });
  const sig = [];
  for (let k = 0; k < 2000; k++) { const o = eeg.step(); if (k >= 500) sig.push(o[0]); }
  let mean = 0; for (const v of sig) mean += v; mean /= sig.length;
  let varSum = 0; for (const v of sig) varSum += (v - mean) ** 2; varSum /= sig.length;
  const bp = bandPowers(sig, 250);
  const se = sampleEntropy(sig, 2, 0.2);
  check('EEG: 19-channel lead-field output has finite variance', Number.isFinite(varSum) && varSum > 0, varSum.toFixed(3));
  check('EEG: non-zero alpha band power', bp.bands.alpha > 0, bp.bands.alpha.toFixed(0));
  check('EEG: positive sample entropy', se > 0, se.toFixed(3));
  check('EEG: 19 electrodes', eeg.M === 19, String(eeg.M));
}

/* 7. Cardiac arrhythmia --------------------------------------------------- */
{
  const t1 = createCardiacTissue({ Nx: 128, Ny: 128, dx: 0.25, D_L: 0.05, D_T: 0.0125, fiber: () => 0 });
  const cvL = t1.measureCV(20, 64, 60, 64, 200, 0.02, 'x');
  const t2 = createCardiacTissue({ Nx: 128, Ny: 128, dx: 0.25, D_L: 0.05, D_T: 0.0125, fiber: () => 0 });
  const cvT = t2.measureCV(64, 20, 64, 60, 200, 0.02, 'y');
  check('Cardiac arrhythmia: CV_L > CV_T for D_L > D_T', cvL > cvT && Number.isFinite(cvL) && Number.isFinite(cvT), `CV_L ${cvL.toFixed(3)} > CV_T ${cvT.toFixed(3)} mm/ms`);

  const t3 = createCardiacTissue({ Nx: 128, Ny: 128, dx: 0.25, D_L: 0.05, D_T: 0.0125, fiber: () => 0 });
  t3.paintScar(60, 0, 68, 128);
  t3.stimulateRect(0, 0, 2, 128, 1.0);
  for (let k = 0; k < 200; k++) t3.step(0.02);
  t3.clearStimulus();
  for (let k = 0; k < 2000; k++) t3.step(0.02);
  let maxRight = 0;
  for (let j = 0; j < 128; j++) for (let i = 72; i < 128; i++) if (t3.u[j * 128 + i] > maxRight) maxRight = t3.u[j * 128 + i];
  check('Cardiac arrhythmia: scar mask blocks conduction', maxRight < 0.5, `max u beyond scar ${maxRight.toFixed(2)}`);
}

/* 8. Cardiac spiral ------------------------------------------------------- */
{
  const sp = createSpiral({ Nx: 128, Ny: 128, dx: 0.25 });
  sp.s1s2({ gap: 45 });
  for (let k = 0; k < 3000; k++) sp.step(0.02);
  const s = sp.singularities();
  const net = s.reduce((a, q) => a + q.charge, 0);
  check('Cardiac spiral: S1–S2 creates a persistent rotor', s.length > 0, `singularities ${s.length}`);
  check('Cardiac spiral: topological charge |n_t| = 1', Math.abs(net) === 1, `sum ${net}`);
  check('Cardiac spiral: tip trajectory recorded', sp.tips.length > 100, `${sp.tips.length} points`);
}

/* Report ------------------------------------------------------------------ */
let failed = 0;
console.log('Validation — eight nonlinear neural and cardiac models');
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  [${r.detail}]`);
}
console.log(failed ? `${failed} check(s) failed` : `All ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
