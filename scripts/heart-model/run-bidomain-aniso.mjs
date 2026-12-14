#!/usr/bin/env node
/* Anisotropic bidomain: equal versus unequal anisotropy ratios.

     node tools/run-bidomain-aniso.mjs

   With equal ratios the two domains redistribute current identically along and
   across the fibres, so the system collapses onto a monodomain. With unequal
   ratios it does not, and that difference is the reason bidomain exists. */
import { createAnisotropicBidomain, velocityAlong } from '../../public/js/heart/model/electrophysiology/tissue/bidomain-aniso.js';

const grid = 16, mid = 8;

function makeTissue(opts) {
  return createAnisotropicBidomain(Object.assign({
    nx: grid, ny: grid, nz: grid,
    geometry: 'box', uniformFibre: [1, 0, 0], dt: 0.02
  }, opts));
}

/* each direction gets a fresh tissue: the probe times from the stimulus
   origin, which must still be excited when the probe starts */
function measureAlong(opts) {
  const t = makeTissue(opts);
  t.stimulusPoint(mid, mid, mid, 2, 1);
  return velocityAlong(t, [mid, mid, mid], [mid + 6, mid, mid]);
}

function measureAcross(opts) {
  const t = makeTissue(opts);
  t.stimulusPoint(mid, mid, mid, 2, 1);
  return velocityAlong(t, [mid, mid, mid], [mid, mid + 6, mid]);
}

const DiL = 0.0024, DiT = 0.0006;

console.log('intracellular DiL/DiT = ' + (DiL / DiT).toFixed(1));
console.log('');
console.log('case                      DeL/DeT   CV along   CV across   CV ratio');

const cases = [
  ['equal ratio, lambda 1', { DeL: DiL, DeT: DiT }],
  ['equal ratio, lambda 4', { DeL: DiL * 4, DeT: DiT * 4 }],
  ['unequal ratio, lambda 4', { DeL: DiL * 4, DeT: DiT * 0.5 }],
  ['unequal ratio, lambda 4b', { DeL: DiL * 0.5, DeT: DiT * 4 }]
];

for (const [label, cfg] of cases) {
  const along = measureAlong(cfg);
  const across = measureAcross(cfg);
  const ratio = (along && across) ? along / across : null;
  console.log(
    label.padEnd(26) +
    (cfg.DeL / cfg.DeT).toFixed(1).padStart(8) +
    (along ? along.toFixed(1) : 'n/a').padStart(11) +
    (across ? across.toFixed(1) : 'n/a').padStart(12) +
    (ratio ? ratio.toFixed(2) : 'n/a').padStart(11)
  );
}

const eq = makeTissue({ DeL: DiL * 4, DeT: DiT * 4 });
console.log('');
console.log('equal-anisotropy flag, lambda 4:', eq.equalAnisotropy);
console.log('predicted velocity ratio:', eq.predictedVelocityRatio().toFixed(3));

const uneq = makeTissue({ DeL: DiL * 4, DeT: DiT * 0.5 });
console.log('equal-anisotropy flag, unequal:', uneq.equalAnisotropy);
console.log('');
console.log('Extracellular field must be bipolar in both cases.');
uneq.stimulusSlab(0, 1, 1);
uneq.run(20);
const r = uneq.extracellularRange();
console.log('  range: ' + r.min.toFixed(4) + ' to ' + r.max.toFixed(4));
