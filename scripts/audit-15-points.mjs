import { createHRV } from "../public/js/models/hrv-model-engine.js";
import { createEcgWaveform } from "../public/js/models/ecg-waveform-engine.js";
import { cardiacOutput } from "../public/js/models/cardiac-output-engine.js";
import * as core from "../public/js/biomech-core.js";

const h1 = Array.from(createHRV().rrSeries(72, 16));
const h2 = Array.from(createHRV().rrSeries(72, 16));
const reproducibilityMaxDiff = h1.reduce((m, v, i) => Math.max(m, Math.abs(v - h2[i])), 0);

const eCoarse = createEcgWaveform();
const eFine = createEcgWaveform();
for (let i = 0; i < 50; i++) eCoarse.step(0.004);
for (let i = 0; i < 100; i++) eFine.step(0.002);

const K1 = core.q4Stiffness(1e9, 0.3, 0.01, 0.01, false);
const K2 = core.q4Stiffness(2e9, 0.3, 0.01, 0.01, false);
let symErr = 0;
let scaleErr = 0;
for (let i = 0; i < 8; i++) {
  for (let j = 0; j < 8; j++) {
    symErr = Math.max(symErr, Math.abs(K1[i][j] - K1[j][i]) / 1e9);
    scaleErr = Math.max(scaleErr, Math.abs(K2[i][j] - 2 * K1[i][j]) / 2e9);
  }
}

console.log({
  reproducibilityMaxDiff,
  co60: Number(cardiacOutput(60).toFixed(4)),
  co90: Number(cardiacOutput(90).toFixed(4)),
  co120: Number(cardiacOutput(120).toFixed(4)),
  q4SymmetryRelErr: Number(symErr.toExponential(2)),
  q4YoungScaleRelErr: Number(scaleErr.toExponential(2)),
  coarseFinite: Number.isFinite(eCoarse.S?.x ?? 0),
  fineFinite: Number.isFinite(eFine.S?.x ?? 0)
});
