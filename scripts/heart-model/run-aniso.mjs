#!/usr/bin/env node
/* Anisotropic conduction: measure velocity along and across the fibres.

     node tools/run-aniso.mjs
     node tools/run-aniso.mjs --grid 28

   A point stimulus produces an elliptical wavefront. The ratio of the two
   velocities should come out near sqrt(Dl / Dt). */
import { createAnisotropicTissue, velocityAlong } from '../../public/js/heart/model/electrophysiology/tissue/monodomain-aniso.js';

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const grid = parseInt(arg('--grid', '32'), 10);
const mid = Math.floor(grid / 2);

const t0 = Date.now();
/* A box with fibres all pointing along x. A shell has no tissue at its centre,
   so a probe there never activates -- the measurement has to be done in a
   geometry where both directions are excitable. */
const tissue = createAnisotropicTissue({
  nx: grid, ny: grid, nz: grid,
  geometry: 'box',
  uniformFibre: [1, 0, 0]
});

console.log('ventricle ' + grid + '^3, ' + tissue.tissueCells + ' cells');
console.log('  Dl / Dt        ' + tissue.Dl + ' / ' + tissue.Dt + '  (ratio ' + tissue.anisotropyRatio.toFixed(1) + ')');
console.log('  expected CV    ratio sqrt(Dl/Dt) = ' + Math.sqrt(tissue.anisotropyRatio).toFixed(2));

/* One measurement per direction, each from a fresh tissue.

   The probe times from the stimulus origin, so that origin must still be
   excited when the probe starts. Advancing the tissue first, or reusing it for
   a second direction, leaves the origin already repolarised -- the crossing is
   never seen and every velocity comes back null. */
function measure(direction) {
  const t = createAnisotropicTissue({
    nx: grid, ny: grid, nz: grid,
    geometry: 'box',
    uniformFibre: [1, 0, 0]
  });
  /* radius 2 cells. A one-cell stimulus dissipates faster than it propagates:
     the liminal length of cardiac tissue is several cells, and below it the
     wave never forms. Too large a stimulus distorts the measurement instead,
     because the excited region itself becomes a broad source. */
  t.stimulusPoint(mid, mid, mid, 2, 1);
  const start = [mid, mid, mid];
  const to = [mid + direction[0] * 6, mid + direction[1] * 6, mid + direction[2] * 6];
  return velocityAlong(t, start, to);
}

const ax = measure([1, 0, 0]);   // along the fibres
const ay = measure([0, 1, 0]);   // across
const az = measure([0, 0, 1]);   // across

const elapsed = Date.now() - t0;
console.log('  wall clock     ' + elapsed + ' ms');
console.log('  CV x           ' + (ax === null ? 'n/a' : ax.toFixed(1) + ' cm/s'));
console.log('  CV y           ' + (ay === null ? 'n/a' : ay.toFixed(1) + ' cm/s'));
console.log('  CV z           ' + (az === null ? 'n/a' : az.toFixed(1) + ' cm/s'));

const vals = [ax, ay, az].filter(v => v !== null);
if (vals.length === 2 || vals.length === 3) {
  console.log('  measured ratio ' + (Math.max(...vals) / Math.min(...vals)).toFixed(2));
}
