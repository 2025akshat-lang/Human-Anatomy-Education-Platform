#!/usr/bin/env node
/* Fibre contraction: what the helical architecture does to the wall.

     node tools/run-mechanics.mjs */
import { contractionFrame, DEFAULT_CONTRACTION, buildShells } from '../../public/js/heart/model/mechanics/fibre-contraction.js';

console.log('fibre angle through the wall');
for (const sh of buildShells()) {
  console.log('  depth ' + sh.depth.toFixed(2) + '  r ' + sh.radius.toFixed(3) +
    '  fibre ' + sh.fibreAngle.toFixed(0) + ' deg');
}

console.log('');
console.log('activation   fibre shortening   net twist    base       apex      opposition');
for (const a of [0, 0.25, 0.5, 0.75, 1.0]) {
  const f = contractionFrame(a);
  console.log(
    '  ' + a.toFixed(2).padEnd(10) +
    f.fibreShorteningPercent.toFixed(1).padStart(6) + ' %        ' +
    f.netTwist.toFixed(4).padStart(9) +
    f.base.toFixed(4).padStart(11) +
    f.apex.toFixed(4).padStart(11) +
    f.opposition.toFixed(4).padStart(11)
  );
}

const full = contractionFrame(1);
console.log('');
console.log('at full activation:');
console.log('  inner and outer layers rotate in opposite directions:',
  Math.sign(full.base) !== Math.sign(full.apex) ? 'yes' : 'no');
console.log('  wall thickening, outer shell:',
  (full.shells[0].thickening * 100).toFixed(1) + ' %');
console.log('  wall thickening, inner shell:',
  (full.shells[full.shells.length - 1].thickening * 100).toFixed(1) + ' %');
