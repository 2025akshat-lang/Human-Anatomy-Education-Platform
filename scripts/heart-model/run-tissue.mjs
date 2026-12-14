#!/usr/bin/env node
/* Run the tissue model on your laptop.

   Usage:
     node tools/run-tissue.mjs                 planar wave, measures velocity
     node tools/run-tissue.mjs --spiral        spiral wave (fibrillation)
     node tools/run-tissue.mjs --grid 192      bigger sheet
     node tools/run-tissue.mjs --ecg out.json  write a pseudo-ECG trace

   No dependencies. Pure CPU. */
import { writeFileSync } from 'node:fs';
import { runProtocol, sampleEcg } from '../../public/js/heart/model/electrophysiology/tissue/tissue.js';

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const grid = parseInt(arg('--grid', '128'), 10);
const spiral = args.includes('--spiral');
const ecgOut = arg('--ecg', null);

const common = { nx: grid, ny: grid };

console.log('tissue ' + grid + ' x ' + grid + ', ' + (spiral ? 'spiral' : 'planar') + ' protocol');

const t0 = Date.now();
const result = runProtocol(spiral
  ? Object.assign({ protocol: 'spiral', durationMs: 800 }, common)
  : Object.assign({ protocol: 'planar', durationMs: 60 }, common));
const elapsed = Date.now() - t0;

console.log('  simulated      ' + result.timeMs.toFixed(0) + ' ms');
console.log('  integration    ' + result.steps + ' steps');
console.log('  wall clock     ' + elapsed + ' ms');
if (result.conductionVelocity) {
  console.log('  conduction     ' + result.conductionVelocity.toFixed(1) + ' cm/s');
}
console.log('  excited cells  ' + result.excited + ' / ' + (grid * grid));
console.log('  mean u         ' + result.activity.toFixed(4));
console.log('  lead I / II    ' + result.leads.I.toFixed(3) + ' / ' + result.leads.II.toFixed(3));

if (ecgOut) {
  const trace = sampleEcg(Object.assign(
    { protocol: spiral ? 'spiral' : 'planar', durationMs: 220, sampleEveryMs: 1 },
    common
  ));
  writeFileSync(ecgOut, JSON.stringify(trace));
  console.log('  wrote ' + ecgOut + ' (' + trace.t.length + ' samples)');
}
