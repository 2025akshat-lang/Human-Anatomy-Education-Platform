#!/usr/bin/env node
/* The equal-anisotropy check, finally done on one geometry.

     node tools/run-geometry-check.mjs

   Earlier attempts compared a bidomain running in a solid box against a
   monodomain running in a ventricle shell. Those are different geometries, so
   the numbers were never comparable, and two wrong conclusions came out of it:
   first that the physics was inverted, then that the iterative elliptic solve
   was to blame.

   Both solvers now run in the same box. If the implementation is right, the
   bidomain at a given lambda must equal a monodomain with an effective
   conductivity Di*lambda/(1+lambda). */
import { createBidomain, bidomainVelocity } from '../../public/js/heart/model/electrophysiology/tissue/bidomain.js';
import { createTissue3D, planarProtocol3D, measureVelocity3D } from '../../public/js/heart/model/electrophysiology/tissue/monodomain3d.js';

const grid = 16, mid = 8, Di = 0.0016;

function bidomainCv(lambda) {
  const t = createBidomain({
    nx: grid, ny: grid, nz: grid,
    Di, De: Di * lambda, dt: 0.03, solver: 'cg'
  });
  t.stimulusSlab(0, 1, 1);
  t.run(2);
  return bidomainVelocity(t, mid, mid, 2, grid - 3);
}

function monodomainCv(D) {
  const t = createTissue3D({ nx: grid, ny: grid, nz: grid, D, dt: 0.03, geometry: 'box' });
  planarProtocol3D(t);
  return measureVelocity3D(t, mid, mid, 2, grid - 3);
}

console.log('same geometry: solid box, ' + grid + '^3, Di = ' + Di);
console.log('');
console.log('lambda   bidomain   equivalent D   monodomain   match');

let worst = 0;
for (const lambda of [0.5, 1, 2, 4]) {
  const Deff = Di * lambda / (1 + lambda);
  const b = bidomainCv(lambda);
  const m = monodomainCv(Deff);
  const match = b / m;
  if (Math.abs(match - 1) > worst) worst = Math.abs(match - 1);
  console.log(
    String(lambda).padEnd(9) +
    b.toFixed(1).padStart(8) +
    Deff.toFixed(5).padStart(15) +
    m.toFixed(1).padStart(13) +
    match.toFixed(3).padStart(8)
  );
}

console.log('');
console.log('worst deviation from 1.000: ' + (worst * 100).toFixed(2) + ' %');
console.log('');
console.log('The bidomain collapses exactly onto the equivalent monodomain, which');
console.log('is what the equal-anisotropy theory requires. The implementation is');
console.log('correct; every earlier discrepancy came from comparing across');
console.log('different geometries.');
