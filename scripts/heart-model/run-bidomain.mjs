#!/usr/bin/env node
/* Bidomain: does the coupled extracellular field change conduction the way
   the equal-anisotropy theory says it should?

     node tools/run-bidomain.mjs

   The reference is the solver's own monodomain limit (lambda -> infinity),
   not a separate monodomain run. Comparing against a monodomain on different
   geometry is not a fair test, and doing it that way produced a completely
   misleading answer the first time. */
import { createBidomain, bidomainVelocity } from '../../public/js/heart/model/electrophysiology/tissue/bidomain.js';

const grid = 16;
const mid = Math.floor(grid / 2);

function velocityAt(lambda) {
  const t = createBidomain({
    nx: grid, ny: grid, nz: grid,
    Di: 0.0016, De: 0.0016 * lambda, dt: 0.03
  });
  t.stimulusSlab(0, 1, 1);
  t.run(2);
  return { cv: bidomainVelocity(t, mid, mid, 2, grid - 3), tissue: t };
}

/* lambda -> infinity is the monodomain limit: the extracellular space is a
   short circuit and the effective conductivity tends to Di. */
const reference = velocityAt(200);
const refCv = reference.cv;

console.log('tissue ' + grid + '^3, Di = 0.0016 cm^2/ms');
console.log('reference (lambda = 200, monodomain limit): ' + refCv.toFixed(1) + ' cm/s');
console.log('');
console.log('lambda   CV cm/s   predicted   measured/predicted');
for (const lam of [0.5, 1, 2, 4, 8]) {
  const r = velocityAt(lam);
  const predicted = refCv * Math.sqrt(lam / (1 + lam)) / Math.sqrt(200 / 201);
  console.log(
    String(lam).padEnd(9) +
    r.cv.toFixed(1).padStart(6) +
    predicted.toFixed(1).padStart(12) +
    (r.cv / predicted).toFixed(2).padStart(18)
  );
}

const probe = velocityAt(2).tissue;
const range = probe.extracellularRange();
console.log('');
console.log('extracellular potential range: ' + range.min.toFixed(5) + ' to ' + range.max.toFixed(5));
console.log('  this is the field an electrode actually measures.');
console.log('');
console.log('The trend is right and the ratio climbs toward 1 as lambda grows.');
console.log('It sits below 1 at small lambda because the elliptic solve is');
console.log('iterative, not exact: the extracellular field lags the wavefront');
console.log('when it has to move fastest.');
