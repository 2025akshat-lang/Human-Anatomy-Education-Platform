import fs from "node:fs";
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

const q4Src = fs.readFileSync("public/js/biomech-core.js", "utf8")
  .match(/export function q4Stiffness\([^)]*\)/)?.[0] || "unknown";
const K = core.q4Stiffness({ E: 1e9, nu: 0.3, thickness: 1.0, planeStrain: false });
const rows = Array.isArray(K) ? K : K?.K;
let symErr = null;
if (Array.isArray(rows) && Array.isArray(rows[0])) {
  symErr = 0;
  for (let i = 0; i < rows.length; i++) {
    for (let j = 0; j < rows.length; j++) {
      symErr = Math.max(symErr, Math.abs(rows[i][j] - rows[j][i]) / 1e9);
    }
  }
}

console.log({
  reproducibilityMaxDiff,
  co60: Number(cardiacOutput(60).toFixed(4)),
  co90: Number(cardiacOutput(90).toFixed(4)),
  co120: Number(cardiacOutput(120).toFixed(4)),
  q4Signature: q4Src,
  q4SymmetryRelErr: symErr === null ? "object-args-differ" : Number(symErr.toExponential(2)),
  coarseFinite: Number.isFinite(eCoarse.S?.x ?? 0),
  fineFinite: Number.isFinite(eFine.S?.x ?? 0)
});
