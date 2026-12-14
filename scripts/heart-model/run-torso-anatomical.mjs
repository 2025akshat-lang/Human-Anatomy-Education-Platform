#!/usr/bin/env node
/* Build the anatomical torso and run the boundary element solve on it.

     node tools/run-torso-anatomical.mjs */
import { buildAnatomicalTorso, widthProfile } from '../../public/js/heart/model/electrophysiology/torso/torso-anatomical.js';
import { buildTransferMatrix, applyTransfer, solidAngle } from '../../public/js/heart/model/electrophysiology/torso/boundary-element.js';
import { createTorsoEcg } from '../../public/js/heart/model/electrophysiology/torso/torso-ecg.js';

const mesh = buildAnatomicalTorso({ rings: 24, segments: 32 });

console.log('anatomical torso: ' + mesh.nodeCount + ' nodes, ' + mesh.triangleCount + ' triangles');
console.log('');

console.log('width profile (half-width cm)');
for (const p of widthProfile(7)) {
  const bar = '#'.repeat(Math.round(p.halfWidth));
  console.log('  h ' + p.h.toFixed(2) + '  ' + p.halfWidth.toFixed(1).padStart(5) + '  ' + bar);
}
console.log('');

/* the surface must be closed: an interior point sees the whole sphere */
let total = 0;
for (let t = 0; t < mesh.triangleCount; t++) {
  const [i0, i1, i2] = mesh.triangles[t];
  total += solidAngle([0, 0, 0], mesh.vertices[i0], mesh.vertices[i1], mesh.vertices[i2]);
}
console.log('solid angle from the centre: ' + total.toFixed(4) + '  (4 pi = ' + (4 * Math.PI).toFixed(4) + ')');

const t0 = Date.now();
const transfer = buildTransferMatrix(mesh);
const buildMs = Date.now() - t0;

const ones = new Float64Array(mesh.nodeCount).fill(1);
const doubled = applyTransfer(transfer, ones, mesh.nodeCount);
let mean = 0, lo = Infinity, hi = -Infinity;
for (let i = 0; i < doubled.length; i++) {
  mean += doubled[i];
  if (doubled[i] < lo) lo = doubled[i];
  if (doubled[i] > hi) hi = doubled[i];
}
mean /= doubled.length;

console.log('transfer matrix: ' + buildMs + ' ms');
console.log('constant field -> ' + mean.toFixed(6) + '  (must be 2), spread ' + (hi - lo).toExponential(2));
console.log('');

/* and the twelve leads, using the anatomical surface */
const torso = createTorsoEcg({ mesh });
const L = torso.leads([{ x: 4, y: 3, z: 0, mx: 0.5, my: 0, mz: 1.0 }]);
console.log('twelve leads from a central dipole');
for (const k of ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6']) {
  console.log('  ' + k.padEnd(4) + L[k].toFixed(5));
}
console.log('');
console.log('Einthoven error: ' + Math.abs(L.II - (L.I + L.III)).toExponential(2));
