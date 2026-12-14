#!/usr/bin/env node
/* Build the torso conductor and evaluate all twelve leads from a cardiac
   dipole. Runs on a laptop; the expensive matrix inversion happens once.

     node tools/run-torso.mjs
     node tools/run-torso.mjs --lat 16 --lon 32   finer surface
*/
import { createTorsoEcg } from '../../public/js/heart/model/electrophysiology/torso/torso-ecg.js';

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const lat = parseInt(arg('--lat', '16'), 10);
const lon = parseInt(arg('--lon', '32'), 10);

const t0 = Date.now();
const torso = createTorsoEcg({ lat, lon });
const buildMs = Date.now() - t0;

console.log('torso: ' + torso.nodeCount + ' nodes, ' + torso.triangleCount + ' triangles');
console.log('  matrix build   ' + buildMs + ' ms');

/* A single dipole, offset left and anterior the way a real heart sits, aimed
   down-left. The offset is what gives the precordial leads a progression:
   a source at the exact centre of a symmetric torso projects almost equally
   onto all six chest electrodes, which is not what a chest lead looks like. */
const sources = [{ x: 4, y: 3, z: 0, mx: 0.5, my: 0, mz: 1.0 }];

const t1 = Date.now();
const L = torso.leads(sources);
const evalMs = Date.now() - t1;

console.log('  evaluation     ' + evalMs + ' ms');
console.log('');
console.log('  limb leads');
for (const k of ['I', 'II', 'III', 'aVR', 'aVL', 'aVF']) {
  console.log('    ' + k.padEnd(4) + (L[k] >= 0 ? ' ' : '') + L[k].toFixed(4));
}
console.log('  precordial leads');
for (const p of ['V1', 'V2', 'V3', 'V4', 'V5', 'V6']) {
  console.log('    ' + p.padEnd(4) + (L[p] >= 0 ? ' ' : '') + L[p].toFixed(4));
}

/* Einthoven's law must hold for the limb leads, and the precordial leads must
   show a progression rather than six copies of the same number */
const einthoven = Math.abs(L.II - (L.I + L.III));
console.log('');
console.log('  Einthoven error  ' + einthoven.toExponential(2));
console.log('  V1 vs V6        ' + (L.V1).toFixed(3) + ' / ' + (L.V6).toFixed(3));
