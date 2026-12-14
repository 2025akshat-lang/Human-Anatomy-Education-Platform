#!/usr/bin/env node
/* Feed a distributed cardiac source into the torso and compare it with the
   single dipole that was used before.

     node tools/run-coupling.mjs */
import { createBidomain } from '../../public/js/heart/model/electrophysiology/tissue/bidomain.js';
import { createTorsoEcg } from '../../public/js/heart/model/electrophysiology/torso/torso-ecg.js';
import { compareSources, distributedSources } from '../../public/js/heart/model/electrophysiology/coupling/bidomain-torso.js';

const grid = 16;

const t0 = Date.now();
const torso = createTorsoEcg({ lat: 16, lon: 32 });
const torsoMs = Date.now() - t0;

const heart = createBidomain({
  nx: grid, ny: grid, nz: grid, Di: 0.0016, De: 0.0032, dt: 0.03
});
heart.stimulusSlab(0, 1, 1);
heart.run(18);

const built = distributedSources(heart);
console.log('bidomain ' + grid + '^3, torso ' + torso.nodeCount + ' nodes');
console.log('  torso build    ' + torsoMs + ' ms');
console.log('  source cells   ' + built.kept + ' of ' + built.total + ' with a gradient');
console.log('');

const cmp = compareSources(heart, torso);

const keys = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
console.log('lead    distributed    single dipole    difference');
for (const k of keys) {
  const d = cmp.distributed[k];
  const s = cmp.single[k];
  console.log(
    '  ' + k.padEnd(4) +
    d.toFixed(4).padStart(12) +
    s.toFixed(4).padStart(16) +
    Math.abs(d - s).toFixed(4).padStart(14)
  );
}
console.log('');
console.log('largest difference: ' + cmp.difference.toFixed(4));
console.log('  A distributed source and a single dipole are not the same measurement.');
console.log('  The gap is what the single-dipole approximation was costing.');
